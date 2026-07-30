import cron from "node-cron";
import { prisma } from "../lib/prisma";
import { runCheck } from "./run-check";
import { FREQUENCY_MS } from "./frequency";
import { sendDailyDigests } from "./digest";

const CONCURRENCY = 5;
const TICK_SCHEDULE = "* * * * *"; // every minute — the finest-grained frequency (5 min) is still safely divisible

async function tick() {
  const now = Date.now();

  const candidates = await prisma.monitor.findMany({
    where: { status: { in: ["ACTIVE", "ERROR"] } },
  });

  const due = candidates.filter((monitor) => {
    if (!monitor.lastCheckedAt) return true; // never checked — run immediately
    const elapsed = now - monitor.lastCheckedAt.getTime();
    return elapsed >= FREQUENCY_MS[monitor.frequency];
  });

  if (due.length === 0) return;

  console.log(`[tick] ${due.length} monitor(s) due for a check`);

  // Simple bounded-concurrency runner so we don't fire off 100 fetches at once.
  const queue = [...due];
  async function worker() {
    while (queue.length > 0) {
      const monitor = queue.shift();
      if (!monitor) return;
      await runCheck(monitor);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
}

console.log("ChangeWatch worker started — checking for due monitors every minute.");

// Run once immediately on startup, then on the cron schedule.
tick().catch((err) => console.error("[tick error]", err));

cron.schedule(TICK_SCHEDULE, () => {
  tick().catch((err) => console.error("[tick error]", err));
});

// Digest users receive one consolidated email each day. The schedule is UTC;
// queued events remain pending if delivery temporarily fails.
cron.schedule("0 9 * * *", () => {
  sendDailyDigests().catch((err) => console.error("[digest error]", err));
});
