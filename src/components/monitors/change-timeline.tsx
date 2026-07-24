"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, GitCommitHorizontal } from "lucide-react";
import type { ChangeEventListItem } from "@/lib/types";
import { timeAgo } from "@/lib/format-time";
import { DiffPreview } from "./diff-preview";

export function ChangeTimeline({ events }: { events: ChangeEventListItem[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(events[0]?.id ?? null);

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-16">
        <GitCommitHorizontal className="h-6 w-6 text-[var(--muted-2)]" />
        <p className="text-[14px] font-medium text-[var(--foreground)]">No changes detected yet</p>
        <p className="text-[13px] text-[var(--muted)]">
          The worker will log a change here the next time this monitor's content differs from its last check.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      {events.map((event) => {
        const expanded = expandedId === event.id;
        return (
          <div key={event.id}>
            <button
              onClick={() => setExpandedId(expanded ? null : event.id)}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-[var(--surface-sunken)]/60"
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              )}
              <div className="flex-1">
                <div className="text-[13.5px] font-medium text-[var(--foreground)]">
                  {event.diffSummary.additions} added, {event.diffSummary.deletions} removed
                </div>
                <div className="text-[12px] text-[var(--muted)]">{timeAgo(event.detectedAt)}</div>
              </div>
              <div className="flex items-center gap-1.5 text-[12px]">
                <span className="rounded-md bg-[var(--success-soft)] px-1.5 py-0.5 font-medium text-[var(--success)]">
                  +{event.diffSummary.additions}
                </span>
                <span className="rounded-md bg-[var(--danger-soft)] px-1.5 py-0.5 font-medium text-[var(--danger)]">
                  -{event.diffSummary.deletions}
                </span>
              </div>
            </button>
            {expanded && (
              <div className="px-5 pb-4">
                <DiffPreview diff={event.diffSummary} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
