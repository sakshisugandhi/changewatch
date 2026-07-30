"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Trash2, Loader2 } from "lucide-react";
import { StatusDot } from "./status-dot";
import { TypeBadge } from "./type-badge";
import { FREQUENCY_LABEL } from "@/lib/types";
import type { MonitorDetailItem } from "@/lib/types";
import { timeAgo } from "@/lib/format-time";

export function MonitorDetailHeader({ monitor }: { monitor: MonitorDetailItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"pause" | "delete" | null>(null);

  async function togglePause() {
    setBusy("pause");
    try {
      await fetch(`/api/monitors/${monitor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: monitor.status === "PAUSED" ? "ACTIVE" : "PAUSED" }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${monitor.name}"? This can't be undone.`)) return;
    setBusy("delete");
    try {
      await fetch(`/api/monitors/${monitor.id}`, { method: "DELETE" });
      router.push("/monitors");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mb-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <StatusDot status={monitor.status} />
          <div>
            <h1 className="text-[19px] font-semibold text-[var(--foreground)]">{monitor.name}</h1>
            <p className="mono text-[13px] text-[var(--muted)]">{monitor.url}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePause}
            disabled={busy !== null}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)] disabled:opacity-50"
          >
            {busy === "pause" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : monitor.status === "PAUSED" ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
            {monitor.status === "PAUSED" ? "Resume" : "Pause"}
          </button>
          <button
            onClick={handleDelete}
            disabled={busy !== null}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-50"
          >
            {busy === "delete" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Delete
          </button>
        </div>
      </div>

      {monitor.lastError && (
        <div className="mt-3 rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-[12.5px] text-[var(--danger)]">
          Last error: {monitor.lastError}
        </div>
      )}

      <div className="mt-4 flex gap-6 border-t border-[var(--border)] pt-4 text-[13px]">
        <Stat label="Type">
          <TypeBadge type={monitor.type} />
        </Stat>
        <Stat label="Frequency">{FREQUENCY_LABEL[monitor.frequency]}</Stat>
        <Stat label="Last checked">{timeAgo(monitor.lastCheckedAt)}</Stat>
        <Stat label="Total checks">{monitor.totalChecks}</Stat>
        {monitor.selector && <Stat label="Selector"><span className="mono">{monitor.selector}</span></Stat>}
        {monitor.jsonPaths.length > 0 && (
          <Stat label="JSON paths"><span className="mono">{monitor.jsonPaths.join(", ")}</span></Stat>
        )}
      </div>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-[var(--muted-2)]">{label}</div>
      <div className="mt-0.5 text-[var(--foreground)]">{children}</div>
    </div>
  );
}
