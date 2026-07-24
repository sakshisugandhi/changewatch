"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { StatCard } from "@/components/monitors/stat-card";
import { MonitorRow } from "@/components/monitors/monitor-row";
import { AddMonitorModal } from "@/components/monitors/add-monitor-modal";
import type { MonitorListItem } from "@/lib/types";

export function MonitorsClient({ monitors }: { monitors: MonitorListItem[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  const active = monitors.filter((m) => m.status === "ACTIVE").length;
  const paused = monitors.filter((m) => m.status === "PAUSED").length;
  const errors = monitors.filter((m) => m.status === "ERROR").length;

  function handleCreated() {
    // Re-runs the server component's data fetch so the new monitor shows up
    // without a full page reload.
    router.refresh();
  }

  return (
    <div className="px-8 py-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-[20px] font-semibold text-[var(--foreground)]">Monitors</h1>
          <span className="rounded-full bg-[var(--surface-sunken)] px-2 py-0.5 text-[12px] font-medium text-[var(--muted)]">
            {monitors.length}
          </span>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" /> Add Monitor
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 flex gap-4">
        <StatCard value={monitors.length} label="Total monitors" />
        <StatCard value={active} label="Active" tone="success" />
        <StatCard value={paused} label="Paused" tone="muted" />
        <StatCard value={errors} label="Errors" tone="danger" />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="grid grid-cols-[1fr_100px_120px_140px_140px_90px] gap-4 border-b border-[var(--border)] px-6 py-3 text-[11px] font-medium uppercase tracking-wide text-[var(--muted-2)]">
          <span>Monitor</span>
          <span>Type</span>
          <span>Frequency</span>
          <span>Last checked</span>
          <span>Last change</span>
          <span></span>
        </div>
        {monitors.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <p className="text-[14px] font-medium text-[var(--foreground)]">No monitors yet</p>
            <p className="text-[13px] text-[var(--muted)]">
              Add your first monitor to start tracking changes.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-1 flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Add your first monitor
            </button>
          </div>
        ) : (
          monitors.map((monitor) => <MonitorRow key={monitor.id} monitor={monitor} />)
        )}
      </div>

      <AddMonitorModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={handleCreated} />
    </div>
  );
}
