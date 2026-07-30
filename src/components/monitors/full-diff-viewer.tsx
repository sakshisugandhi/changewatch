"use client";

interface FullDiffViewerProps {
  oldContent: string;
  newContent: string;
}

export function FullDiffViewer({ oldContent, newContent }: FullDiffViewerProps) {
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-[var(--border)]">
      <div className="grid grid-cols-2 divide-x divide-[var(--border)] bg-[var(--surface-sunken)] text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
        <div className="px-3 py-2">Before</div>
        <div className="px-3 py-2">After</div>
      </div>
      <div className="grid max-h-[32rem] grid-cols-2 divide-x divide-[var(--border)] overflow-auto bg-[var(--surface)]">
        <pre className="mono whitespace-pre-wrap break-words p-3 text-[12px] leading-5 text-[var(--diff-del-text)]">{oldContent}</pre>
        <pre className="mono whitespace-pre-wrap break-words p-3 text-[12px] leading-5 text-[var(--diff-add-text)]">{newContent}</pre>
      </div>
    </div>
  );
}
