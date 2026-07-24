import * as cheerio from "cheerio";

interface ExtractInput {
  type: "WEBPAGE" | "API";
  rawContent: string;
  selector: string | null;
  ignorePatterns: string[];
}

/**
 * Reduces a raw fetch response down to the "meaningful" content we actually
 * want to diff — stripping out noise (ads, timestamps, session tokens) so we
 * don't fire false-positive change alerts on every single check.
 */
export function extractContent({ type, rawContent, selector, ignorePatterns }: ExtractInput): string {
  if (type === "WEBPAGE") {
    return extractWebpageContent(rawContent, selector, ignorePatterns);
  }
  return extractApiContent(rawContent, ignorePatterns);
}

function extractWebpageContent(html: string, selector: string | null, ignorePatterns: string[]): string {
  const $ = cheerio.load(html);

  // Remove elements matching ignore patterns (CSS selectors) BEFORE scoping,
  // so e.g. a timestamp inside the watched region still gets stripped.
  for (const pattern of ignorePatterns) {
    try {
      $(pattern).remove();
    } catch {
      // Invalid selector — skip rather than crash the whole check.
    }
  }

  // Scripts/styles are pure noise for content diffing.
  $("script, style, noscript").remove();

  const scope = selector ? $(selector) : $("body");

  if (selector && scope.length === 0) {
    // Selector didn't match anything — surface this clearly rather than
    // silently diffing the whole page (which would defeat the point of
    // scoping in the first place).
    throw new Error(`Selector "${selector}" matched no elements.`);
  }

  // Normalize whitespace so incidental formatting changes (extra newlines,
  // indentation) don't register as content changes.
  return scope
    .text()
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

function extractApiContent(rawJson: string, ignorePatterns: string[]): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    // Not valid JSON (or the endpoint returned something else) — diff the raw
    // text instead of throwing, so non-JSON "API" endpoints still work.
    return rawJson.trim();
  }

  const stripped = stripKeys(parsed, new Set(ignorePatterns));
  const sorted = sortKeysDeep(stripped);
  // Stable, pretty-printed JSON so key-order or formatting differences from
  // the server don't register as false-positive diffs.
  return JSON.stringify(sorted, null, 2);
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value !== null && typeof value === "object") {
    const sortedEntries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    const result: Record<string, unknown> = {};
    for (const [key, val] of sortedEntries) {
      result[key] = sortKeysDeep(val);
    }
    return result;
  }
  return value;
}

function stripKeys(value: unknown, keysToStrip: Set<string>): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stripKeys(item, keysToStrip));
  }
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (keysToStrip.has(key)) continue;
      result[key] = stripKeys(val, keysToStrip);
    }
    return result;
  }
  return value;
}
