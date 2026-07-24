"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import type { MonitorListItem } from "@/lib/types";
import { FREQUENCY_LABEL } from "@/lib/types";
import { timeAgo } from "@/lib/format-time";
import { StatusDot } from "./status-dot";
import { TypeBadge } from "./type-badge";

export function MonitorRow({ monitor }: { monitor: MonitorListItem }) {
  const isError = monitor.status === "ERROR";
  const [checkedLabel, setCheckedLabel] = useState("—");
  const [changedLabel, setChangedLabel] = useState("—");

  useEffect(() => {
    const referenceTime = Date.now();
    setCheckedLabel(timeAgo(monitor.lastCheckedAt, referenceTime));
    setChangedLabel(timeAgo(monitor.lastChangedAt, referenceTime));
  }, [monitor.lastCheckedAt, monitor.lastChangedAt]);

  return (
    <div className="grid grid-cols-[1fr_100px_120px_140px_140px_90px] items-center gap-4 border-b border-[var(--border)] px-6 py-3.5 last:border-b-0 hover:bg-[var(--surface-sunken)]/60">
      <div className="flex items-center gap-3 min-w-0">
        <StatusDot status={monitor.status} />
        <div className="min-w-0">
          <div className="truncate text-[13.5px] font-medium text-[var(--foreground)]">
            {monitor.name}
          </div>
          <div className="mono truncate text-[12px] text-[var(--muted)]">{monitor.url}</div>
        </div>
      </div>

      <TypeBadge type={monitor.type} />

      <span className="text-[13px] text-[var(--muted)]">{FREQUENCY_LABEL[monitor.frequency]}</span>

      <span className="text-[13px] text-[var(--muted)]">{checkedLabel}</span>

      {isError ? (
        <span className="inline-flex w-fit items-center rounded-md bg-[var(--danger-soft)] px-2 py-0.5 text-[12px] font-medium text-[var(--danger)]">
          Check failed
        </span>
      ) : (
        <span className="text-[13px] text-[var(--muted)]">{changedLabel}</span>
      )}

      <Link
        href={`/monitors/${monitor.id}`}
        className="ml-auto flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12.5px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)]"
      >
        <Eye className="h-3.5 w-3.5" />
        View
      </Link>
    </div>
  );
}
