import { diffLines } from "diff";

export interface DiffSummary {
  type: "text" | "json";
  additions: number;
  deletions: number;
  // Compact, human-readable preview lines (max ~20) for the "diff_summary"
  // column and for the email alert body. The full before/after content lives
  // on the Snapshot rows — this is just the at-a-glance summary.
  preview: DiffLine[];
  fields?: JsonDiffField[];
  truncated?: boolean;
}

export interface DiffLine {
  type: "add" | "remove" | "context";
  value: string;
}

export interface JsonDiffField {
  path: string;
  type: "added" | "removed" | "changed";
  oldValue?: unknown;
  newValue?: unknown;
}

const MAX_PREVIEW_LINES = 30;
const MAX_PREVIEW_VALUE_LENGTH = 2_000;
const MAX_JSON_DIFF_FIELDS = 100;

/**
 * Computes a diff between two versions of extracted content. Webpages are
 * diffed line-by-line as plain text; APIs are diffed the same way but over
 * pretty-printed, key-sorted JSON, which in practice reads like a structured
 * field-level diff (each field lands on its own line).
 */
export function computeDiff(oldContent: string, newContent: string, type: "WEBPAGE" | "API"): DiffSummary {
  if (type === "API") return computeJsonDiff(oldContent, newContent);

  const parts = diffLines(oldContent, newContent);

  let additions = 0;
  let deletions = 0;
  const preview: DiffLine[] = [];

  for (const part of parts) {
    const lines = part.value.split("\n").filter((l) => l.length > 0);

    if (part.added) {
      additions += lines.length;
      for (const line of lines) addPreviewLine(preview, "add", line);
    } else if (part.removed) {
      deletions += lines.length;
      for (const line of lines) addPreviewLine(preview, "remove", line);
    } else {
      // Context lines: only keep a line or two around changes so the preview
      // stays scannable instead of dumping the whole unchanged document.
      for (const line of lines.slice(0, 1)) addPreviewLine(preview, "context", line);
    }
  }

  return {
    type: "text",
    additions,
    deletions,
    preview,
  };
}

function computeJsonDiff(oldContent: string, newContent: string): DiffSummary {
  try {
    const result: JsonDiffResult = { fields: [], additions: 0, deletions: 0, truncated: false };
    collectJsonChanges(JSON.parse(oldContent), JSON.parse(newContent), "$", result);
    const preview = result.fields.slice(0, MAX_PREVIEW_LINES).map((field): DiffLine => ({
      type: field.type === "removed" ? "remove" : "add",
      value: formatJsonChange(field),
    }));
    return {
      type: "json",
      additions: result.additions,
      deletions: result.deletions,
      preview,
      fields: result.fields,
      truncated: result.truncated,
    };
  } catch {
    // A non-JSON API response is intentionally supported by extraction; use
    // the regular text diff in that case.
    return computeDiff(oldContent, newContent, "WEBPAGE");
  }
}

interface JsonDiffResult {
  fields: JsonDiffField[];
  additions: number;
  deletions: number;
  truncated: boolean;
}

function collectJsonChanges(oldValue: unknown, newValue: unknown, path: string, result: JsonDiffResult) {
  if (Object.is(oldValue, newValue)) return;
  if (oldValue === undefined) {
    result.additions += 1;
    addJsonField(result, { path, type: "added", newValue: compactValue(newValue) });
    return;
  }
  if (newValue === undefined) {
    result.deletions += 1;
    addJsonField(result, { path, type: "removed", oldValue: compactValue(oldValue) });
    return;
  }
  if (Array.isArray(oldValue) && Array.isArray(newValue)) {
    const length = Math.max(oldValue.length, newValue.length);
    for (let index = 0; index < length; index += 1) {
      collectJsonChanges(oldValue[index], newValue[index], `${path}[${index}]`, result);
    }
    return;
  }
  if (isObject(oldValue) && isObject(newValue)) {
    const keys = [...new Set([...Object.keys(oldValue), ...Object.keys(newValue)])].sort();
    for (const key of keys) collectJsonChanges(oldValue[key], newValue[key], `${path}.${key}`, result);
    return;
  }
  addJsonField(result, {
    path,
    type: "changed",
    oldValue: compactValue(oldValue),
    newValue: compactValue(newValue),
  });
}

function addPreviewLine(preview: DiffLine[], type: DiffLine["type"], value: string) {
  if (preview.length >= MAX_PREVIEW_LINES) return;
  preview.push({ type, value: truncateText(value) });
}

function addJsonField(result: JsonDiffResult, field: JsonDiffField) {
  if (result.fields.length >= MAX_JSON_DIFF_FIELDS) {
    result.truncated = true;
    return;
  }
  result.fields.push(field);
}

function compactValue(value: unknown): unknown {
  const serialized = JSON.stringify(value) ?? "undefined";
  if (serialized.length <= MAX_PREVIEW_VALUE_LENGTH) return value;
  return `${serialized.slice(0, MAX_PREVIEW_VALUE_LENGTH)}… [truncated ${serialized.length - MAX_PREVIEW_VALUE_LENGTH} characters]`;
}

function truncateText(value: string): string {
  if (value.length <= MAX_PREVIEW_VALUE_LENGTH) return value;
  return `${value.slice(0, MAX_PREVIEW_VALUE_LENGTH)}… [truncated ${value.length - MAX_PREVIEW_VALUE_LENGTH} characters]`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function formatJsonChange(field: JsonDiffField): string {
  if (field.type === "added") return `${field.path}: ${JSON.stringify(field.newValue)}`;
  if (field.type === "removed") return `${field.path}: ${JSON.stringify(field.oldValue)}`;
  return `${field.path}: ${JSON.stringify(field.oldValue)} → ${JSON.stringify(field.newValue)}`;
}
