import type { MonitorType } from "@/lib/types";

export function TypeBadge({ type }: { type: MonitorType }) {
  const isApi = type === "API";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
        isApi
          ? "border-[var(--accent)]/20 bg-[var(--accent-soft)] text-[var(--accent)]"
          : "border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--muted)]"
      }`}
    >
      {isApi ? "API" : "Webpage"}
    </span>
  );
}
