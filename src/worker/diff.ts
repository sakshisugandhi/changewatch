import { diffLines } from "diff";

export interface DiffSummary {
  type: "text" | "json";
  additions: number;
  deletions: number;
  // Compact, human-readable preview lines (max ~20) for the "diff_summary"
  // column and for the email alert body. The full before/after content lives
  // on the Snapshot rows — this is just the at-a-glance summary.
  preview: DiffLine[];
}

export interface DiffLine {
  type: "add" | "remove" | "context";
  value: string;
}

const MAX_PREVIEW_LINES = 30;

/**
 * Computes a diff between two versions of extracted content. Webpages are
 * diffed line-by-line as plain text; APIs are diffed the same way but over
 * pretty-printed, key-sorted JSON, which in practice reads like a structured
 * field-level diff (each field lands on its own line).
 */
export function computeDiff(oldContent: string, newContent: string, type: "WEBPAGE" | "API"): DiffSummary {
  const parts = diffLines(oldContent, newContent);

  let additions = 0;
  let deletions = 0;
  const preview: DiffLine[] = [];

  for (const part of parts) {
    const lines = part.value.split("\n").filter((l) => l.length > 0);

    if (part.added) {
      additions += lines.length;
      for (const line of lines) preview.push({ type: "add", value: line });
    } else if (part.removed) {
      deletions += lines.length;
      for (const line of lines) preview.push({ type: "remove", value: line });
    } else {
      // Context lines: only keep a line or two around changes so the preview
      // stays scannable instead of dumping the whole unchanged document.
      for (const line of lines.slice(0, 1)) preview.push({ type: "context", value: line });
    }
  }

  return {
    type: type === "API" ? "json" : "text",
    additions,
    deletions,
    preview: preview.slice(0, MAX_PREVIEW_LINES),
  };
}
