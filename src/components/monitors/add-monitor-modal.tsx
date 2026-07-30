"use client";

import { useState } from "react";
import { X, Globe, Zap, Plus, Loader2 } from "lucide-react";

interface AddMonitorModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const WEBPAGE_PATTERN_SUGGESTIONS = ["[data-timestamp]", "#csrf-token", ".live-count", "[data-session]"];
const API_PATTERN_SUGGESTIONS = ["timestamp", "updatedAt", "requestId", "traceId"];

const FREQUENCY_OPTIONS = [
  { value: "MIN_5", label: "Every 5 min" },
  { value: "MIN_15", label: "Every 15 min" },
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
] as const;

export function AddMonitorModal({ open, onClose, onCreated }: AddMonitorModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"WEBPAGE" | "API">("WEBPAGE");
  const [url, setUrl] = useState("");
  const [frequency, setFrequency] = useState<(typeof FREQUENCY_OPTIONS)[number]["value"]>("HOURLY");
  const [patterns, setPatterns] = useState<string[]>(["[data-timestamp]"]);
  const [selector, setSelector] = useState("");
  const [jsonPathsText, setJsonPathsText] = useState("");
  const [customPattern, setCustomPattern] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function addPattern(p: string) {
    const pattern = p.trim();
    if (pattern && !patterns.includes(pattern)) setPatterns([...patterns, pattern]);
  }

  function removePattern(p: string) {
    setPatterns(patterns.filter((existing) => existing !== p));
  }

  function resetForm() {
    setName("");
    setUrl("");
    setType("WEBPAGE");
    setFrequency("HOURLY");
    setPatterns(["[data-timestamp]"]);
    setSelector("");
    setJsonPathsText("");
    setCustomPattern("");
    setError(null);
  }

  async function handleSubmit() {
    if (!url.trim()) {
      setError("URL is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/monitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || url.trim(),
          url: url.trim(),
          type,
          frequency,
          ignorePatterns: patterns,
          selector: type === "WEBPAGE" ? selector.trim() : undefined,
          jsonPaths:
            type === "API"
              ? jsonPathsText.split(/[\n,]/).map((path) => path.trim()).filter(Boolean)
              : undefined,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to create monitor.");
      }
      resetForm();
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[var(--surface)] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--border)] px-6 py-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--foreground)]">Add monitor</h2>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">
              Configure a new URL or API endpoint to watch for changes.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--surface-sunken)]"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
          {/* Name */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Competitor Pricing"
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>

          {/* URL */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
              URL <span className="text-[var(--danger)]">*</span>
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
              className="mono w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>

          {/* Monitor type toggle */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
              Monitor type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setType("WEBPAGE");
                  setPatterns((current) => current.length === 0 ? ["[data-timestamp]"] : current);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  type === "WEBPAGE"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-sunken)]"
                }`}
              >
                <Globe className="h-4 w-4" /> Webpage
              </button>
              <button
                onClick={() => {
                  setType("API");
                  setPatterns((current) => current.filter((pattern) => !WEBPAGE_PATTERN_SUGGESTIONS.includes(pattern)));
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  type === "API"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-sunken)]"
                }`}
              >
                <Zap className="h-4 w-4" /> API
              </button>
            </div>
            <p className="mt-1.5 text-[12px] text-[var(--muted-2)]">
              {type === "WEBPAGE"
                ? "Track visual or structural changes on a webpage."
                : "Track structural changes in a JSON API response."}
            </p>
          </div>

          {type === "WEBPAGE" ? (
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
                CSS selector <span className="font-normal text-[var(--muted-2)]">(optional)</span>
              </label>
              <input
                type="text"
                value={selector}
                onChange={(e) => setSelector(e.target.value)}
                placeholder="e.g. main .pricing-table"
                className="mono w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />
              <p className="mt-1.5 text-[12px] text-[var(--muted-2)]">
                Monitor only this part of the page instead of its entire body.
              </p>
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
                JSON paths <span className="font-normal text-[var(--muted-2)]">(optional)</span>
              </label>
              <textarea
                value={jsonPathsText}
                onChange={(e) => setJsonPathsText(e.target.value)}
                placeholder={"data.price\nitems.0.name"}
                rows={3}
                className="mono w-full resize-y rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />
              <p className="mt-1.5 text-[12px] text-[var(--muted-2)]">
                One dot-notation path per line (or comma-separated). Leave empty to compare the complete response.
              </p>
            </div>
          )}

          {/* Frequency */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
              Check frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as typeof frequency)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)]"
            >
              {FREQUENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Ignore patterns */}
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
              Ignore patterns
            </label>
            <p className="mb-2 text-[12px] text-[var(--muted-2)]">
              {type === "WEBPAGE"
                ? "CSS selectors for elements to exclude from comparison (timestamps, counters, etc.)"
                : "JSON key names to exclude everywhere in the response (timestamps, request IDs, etc.)"}
            </p>
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-[var(--border)] p-2">
              {patterns.map((p) => (
                <span
                  key={p}
                  className="mono flex items-center gap-1.5 rounded-md bg-[var(--surface-sunken)] px-2 py-1 text-[12px] text-[var(--foreground)]"
                >
                  {p}
                  <button onClick={() => removePattern(p)} aria-label={`Remove ${p}`}>
                    <X className="h-3 w-3 text-[var(--muted)] hover:text-[var(--danger)]" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[12px] text-[var(--muted-2)] self-center">Suggestions:</span>
              {(type === "WEBPAGE" ? WEBPAGE_PATTERN_SUGGESTIONS : API_PATTERN_SUGGESTIONS)
                .filter((p) => !patterns.includes(p)).map((p) => (
                <button
                  key={p}
                  onClick={() => addPattern(p)}
                  className="mono flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-[11.5px] text-[var(--muted)] hover:bg-[var(--surface-sunken)]"
                >
                  <Plus className="h-3 w-3" /> {p}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPattern(customPattern);
                    setCustomPattern("");
                  }
                }}
                placeholder={type === "WEBPAGE" ? ".ad-banner" : "volatileField"}
                className="mono min-w-0 flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-[12.5px] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => {
                  addPattern(customPattern);
                  setCustomPattern("");
                }}
                className="rounded-lg border border-[var(--border)] px-3 py-2 text-[12.5px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)]"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-4">
          {error ? (
            <p className="text-[12px] font-medium text-[var(--danger)]">{error}</p>
          ) : (
            <p className="text-[12px] text-[var(--muted-2)]">First check runs immediately after creation.</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => {
                resetForm();
                onClose();
              }}
              disabled={submitting}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-[13.5px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Creating...
                </>
              ) : (
                <>+ Create monitor</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
