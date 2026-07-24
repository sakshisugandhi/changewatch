import type { MonitorStatus } from "@/lib/types";

const STATUS_COLOR: Record<MonitorStatus, string> = {
  ACTIVE: "bg-[var(--success)]",
  PAUSED: "bg-[var(--paused)]",
  ERROR: "bg-[var(--danger)]",
};

const STATUS_LABEL: Record<MonitorStatus, string> = {
  ACTIVE: "Active",
  PAUSED: "Paused",
  ERROR: "Error",
};

export function StatusDot({ status }: { status: MonitorStatus }) {
  return (
    <span
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${STATUS_COLOR[status]}`}
      title={STATUS_LABEL[status]}
    />
  );
}
