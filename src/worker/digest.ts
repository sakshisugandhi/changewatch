import { prisma } from "../lib/prisma";
import { sendDigestAlert } from "./notify";

/** Sends one email per digest user for all change events not already notified. */
export async function sendDailyDigests() {
  const events = await prisma.changeEvent.findMany({
    where: { notifiedAt: null, monitor: { user: { notificationMode: "DIGEST" } } },
    include: { monitor: { include: { user: true } } },
    orderBy: { detectedAt: "asc" },
    take: 1_000,
  });
  const byUser = new Map<string, typeof events>();
  for (const event of events) {
    const current = byUser.get(event.monitor.userId) ?? [];
    current.push(event);
    byUser.set(event.monitor.userId, current);
  }

  for (const userEvents of byUser.values()) {
    const user = userEvents[0].monitor.user;
    try {
      await sendDigestAlert({
        toEmail: user.email,
        changes: userEvents.map((event) => ({ monitorName: event.monitor.name, monitorUrl: event.monitor.url, detectedAt: event.detectedAt })),
      });
      await prisma.changeEvent.updateMany({ where: { id: { in: userEvents.map((event) => event.id) } }, data: { notifiedAt: new Date() } });
    } catch (error) {
      console.error(`[digest failed] ${user.email}:`, error);
    }
  }
}
