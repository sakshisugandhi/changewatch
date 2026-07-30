import { prisma } from "../lib/prisma";
import type { Monitor } from "@prisma/client";
import { fetchUrl } from "./fetch-url";
import { extractContent } from "./extract";
import { hashContent } from "./hash";
import { computeDiff } from "./diff";
import { sendChangeAlert, sendWebhookAlerts } from "./notify";

const MAX_CONSECUTIVE_FAILS_BEFORE_ERROR_STATUS = 3;

export async function runCheck(monitor: Monitor): Promise<void> {
  try {
    const raw = await fetchUrl(monitor.url);
    const extracted = extractContent({
      type: monitor.type,
      rawContent: raw,
      selector: monitor.selector,
      jsonPaths: monitor.jsonPaths,
      ignorePatterns: monitor.ignorePatterns,
    });
    const contentHash = hashContent(extracted);

    const lastSnapshot = await prisma.snapshot.findFirst({
      where: { monitorId: monitor.id },
      orderBy: { capturedAt: "desc" },
    });

    const changed = !lastSnapshot || lastSnapshot.contentHash !== contentHash;

    if (changed) {
      // Snapshots are baselines, not a log of every successful poll. Keeping
      // only the initial snapshot and content-changing versions prevents
      // storage from growing with identical response bodies.
      const newSnapshot = await prisma.snapshot.create({
        data: {
          monitorId: monitor.id,
          contentHash,
          rawContent: extracted,
        },
      });

      if (lastSnapshot) {
      // Only fire a "change event" when there WAS a previous snapshot to
      // compare against — the very first check just establishes a baseline.
      const diff = computeDiff(lastSnapshot.rawContent, extracted, monitor.type);

        const event = await prisma.changeEvent.create({
          data: {
            monitorId: monitor.id,
            oldSnapshotId: lastSnapshot.id,
            newSnapshotId: newSnapshot.id,
            diffSummary: JSON.parse(JSON.stringify(diff)), // plain JSON for the Prisma Json column
          },
        });

        const user = await prisma.user.findUnique({ where: { id: monitor.userId } });
        if (user?.notificationMode === "INSTANT") {
          try {
            await Promise.all([
              sendChangeAlert({ toEmail: user.email, monitorName: monitor.name, monitorUrl: monitor.url, diff }),
              sendWebhookAlerts({
                slackWebhookUrl: user.slackWebhookUrl,
                webhookUrl: user.webhookUrl,
                monitorName: monitor.name,
                monitorUrl: monitor.url,
                diff,
              }),
            ]);
            await prisma.changeEvent.update({ where: { id: event.id }, data: { notifiedAt: new Date() } });
          } catch (notificationError) {
            console.error(`[notification failed] ${monitor.name}:`, notificationError);
          }
        }
      }
    }

    await prisma.monitor.update({
      where: { id: monitor.id },
      data: {
        status: "ACTIVE",
        lastCheckedAt: new Date(),
        lastChangedAt: changed ? new Date() : monitor.lastChangedAt,
        checkCount: { increment: 1 },
        lastError: null,
        consecutiveFails: 0,
      },
    });

    console.log(
      `[check] ${monitor.name} — ${changed ? "CHANGED" : "no change"} (${monitor.url})`
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    const fails = monitor.consecutiveFails + 1;

    await prisma.monitor.update({
      where: { id: monitor.id },
      data: {
        lastCheckedAt: new Date(),
        lastError: message,
        consecutiveFails: fails,
        status: fails >= MAX_CONSECUTIVE_FAILS_BEFORE_ERROR_STATUS ? "ERROR" : monitor.status,
      },
    });

    console.error(`[check failed] ${monitor.name} (${monitor.url}): ${message}`);
  }
}
