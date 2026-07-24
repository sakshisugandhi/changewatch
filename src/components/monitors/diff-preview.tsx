import type { DiffSummaryItem } from "@/lib/types";

export function DiffPreview({ diff }: { diff: DiffSummaryItem }) {
  return (
    <div className="mono overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]">
      {diff.preview.map((line, i) => (
        <div
          key={i}
          className={`px-3 py-1 text-[12.5px] whitespace-pre-wrap ${
            line.type === "add"
              ? "bg-[var(--diff-add-bg)] text-[var(--diff-add-text)]"
              : line.type === "remove"
                ? "bg-[var(--diff-del-bg)] text-[var(--diff-del-text)]"
                : "text-[var(--muted)]"
          }`}
        >
          <span className="select-none opacity-60">
            {line.type === "add" ? "+ " : line.type === "remove" ? "- " : "  "}
          </span>
          {line.value}
        </div>
      ))}
    </div>
  );
}
