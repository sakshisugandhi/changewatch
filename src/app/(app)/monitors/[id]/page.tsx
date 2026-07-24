import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { MonitorDetailHeader } from "@/components/monitors/monitor-detail-header";
import { ChangeTimeline } from "@/components/monitors/change-timeline";
import type { MonitorDetailItem, ChangeEventListItem, DiffSummaryItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MonitorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const monitor = await prisma.monitor.findFirst({ where: { id, userId: session.user.id } });
  if (!monitor) notFound();

  const [changeEvents, totalChecks] = await Promise.all([
    prisma.changeEvent.findMany({
      where: { monitorId: id },
      orderBy: { detectedAt: "desc" },
      take: 50,
    }),
    prisma.snapshot.count({ where: { monitorId: id } }),
  ]);

  const monitorItem: MonitorDetailItem = {
    id: monitor.id,
    name: monitor.name,
    url: monitor.url,
    type: monitor.type,
    frequency: monitor.frequency,
    status: monitor.status,
    lastCheckedAt: monitor.lastCheckedAt?.toISOString() ?? null,
    lastChangedAt: monitor.lastChangedAt?.toISOString() ?? null,
    lastError: monitor.lastError,
    selector: monitor.selector,
    ignorePatterns: monitor.ignorePatterns,
    createdAt: monitor.createdAt.toISOString(),
    totalChecks,
  };

  const events: ChangeEventListItem[] = changeEvents.map((e) => ({
    id: e.id,
    detectedAt: e.detectedAt.toISOString(),
    diffSummary: e.diffSummary as unknown as DiffSummaryItem,
  }));

  return (
    <div className="px-8 py-6">
      <Link
        href="/monitors"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Monitors
      </Link>

      <MonitorDetailHeader monitor={monitorItem} />

      <h2 className="mb-3 text-[14px] font-semibold text-[var(--foreground)]">Change history</h2>
      <ChangeTimeline events={events} />
    </div>
  );
}
