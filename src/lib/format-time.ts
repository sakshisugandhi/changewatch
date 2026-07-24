export function timeAgo(iso: string | null, referenceTime?: number): string {
  if (!iso) return "—";

  const date = new Date(iso);
  const now = referenceTime ?? Date.now();
  const diffMs = now - date.getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
