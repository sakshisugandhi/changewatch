"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, GitCommitHorizontal } from "lucide-react";
import type { ChangeEventListItem } from "@/lib/types";
import { timeAgo } from "@/lib/format-time";
import { DiffPreview } from "./diff-preview";
import { FullDiffViewer } from "./full-diff-viewer";

export function ChangeTimeline({ monitorId, events }: { monitorId: string; events: ChangeEventListItem[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(events[0]?.id ?? null);
  const [fullDiffs, setFullDiffs] = useState<Record<string, { oldContent: string; newContent: string }>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const visibleEvents = events.filter((event) => {
    const date = event.detectedAt.slice(0, 10);
    return (!fromDate || date >= fromDate) && (!toDate || date <= toDate);
  });

  async function toggleEvent(event: ChangeEventListItem) {
    if (expandedId === event.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(event.id);
    setLoadError(null);
    if (fullDiffs[event.id]) return;
    setLoadingId(event.id);
    try {
      const response = await fetch(`/api/monitors/${monitorId}/events/${event.id}`);
      const body = await response.json().catch(() => null);
      if (!response.ok || !body) throw new Error(body?.error ?? "Could not load the full diff.");
      setFullDiffs((current) => ({ ...current, [event.id]: body }));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load the full diff.");
    } finally {
      setLoadingId(null);
    }
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-16">
        <GitCommitHorizontal className="h-6 w-6 text-[var(--muted-2)]" />
        <p className="text-[14px] font-medium text-[var(--foreground)]">No changes detected yet</p>
        <p className="text-[13px] text-[var(--muted)]">
          The worker will log a change here the next time this monitor&apos;s content differs from its last check.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-end gap-3 px-5 py-3.5">
        <label className="text-[12px] text-[var(--muted)]">
          From
          <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="ml-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[12px] text-[var(--foreground)]" />
        </label>
        <label className="text-[12px] text-[var(--muted)]">
          To
          <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="ml-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[12px] text-[var(--foreground)]" />
        </label>
        {(fromDate || toDate) && <button onClick={() => { setFromDate(""); setToDate(""); }} className="text-[12px] font-medium text-[var(--accent)]">Clear</button>}
      </div>
      {visibleEvents.length === 0 && (
        <p className="px-5 py-8 text-center text-[13px] text-[var(--muted)]">No changes in this date range.</p>
      )}
      {visibleEvents.map((event) => {
        const expanded = expandedId === event.id;
        return (
          <div key={event.id}>
            <button
              onClick={() => toggleEvent(event)}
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
                {loadingId === event.id && <p className="mt-3 text-[12px] text-[var(--muted)]">Loading complete before/after content…</p>}
                {loadError && expanded && <p className="mt-3 text-[12px] text-[var(--danger)]">{loadError}</p>}
                {fullDiffs[event.id] && <FullDiffViewer {...fullDiffs[event.id]} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
