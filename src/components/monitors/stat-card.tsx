interface StatCardProps {
  value: number;
  label: string;
  tone?: "default" | "success" | "danger" | "muted";
}

const TONE_CLASSES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-[var(--foreground)]",
  success: "text-[var(--success)]",
  danger: "text-[var(--danger)]",
  muted: "text-[var(--muted)]",
};

export function StatCard({ value, label, tone = "default" }: StatCardProps) {
  return (
    <div className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
      <div className={`text-2xl font-semibold tabular-nums ${TONE_CLASSES[tone]}`}>{value}</div>
      <div className="mt-1 text-[13px] text-[var(--muted)]">{label}</div>
    </div>
  );
}
