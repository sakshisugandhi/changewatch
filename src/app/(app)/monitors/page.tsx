import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { MonitorsClient } from "@/components/monitors/monitors-client";
import type { MonitorListItem } from "@/lib/types";

// Server component: runs on every request (no caching), so a newly created
// monitor always shows up immediately after router.refresh().
export const dynamic = "force-dynamic";

export default async function MonitorsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const monitors = await prisma.monitor.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const items: MonitorListItem[] = monitors.map((m) => ({
    id: m.id,
    name: m.name,
    url: m.url,
    type: m.type,
    frequency: m.frequency,
    status: m.status,
    lastCheckedAt: m.lastCheckedAt?.toISOString() ?? null,
    lastChangedAt: m.lastChangedAt?.toISOString() ?? null,
    lastError: m.lastError,
  }));

  return <MonitorsClient monitors={items} />;
}
