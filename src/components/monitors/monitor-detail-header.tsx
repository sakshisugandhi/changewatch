"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Trash2, Loader2, Pencil, Save, X } from "lucide-react";
import { StatusDot } from "./status-dot";
import { TypeBadge } from "./type-badge";
import { FREQUENCY_LABEL } from "@/lib/types";
import type { MonitorDetailItem } from "@/lib/types";
import { timeAgo } from "@/lib/format-time";

export function MonitorDetailHeader({ monitor }: { monitor: MonitorDetailItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"pause" | "delete" | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [name, setName] = useState(monitor.name);
  const [url, setUrl] = useState(monitor.url);
  const [type, setType] = useState(monitor.type);
  const [frequency, setFrequency] = useState(monitor.frequency);
  const [selector, setSelector] = useState(monitor.selector ?? "");
  const [jsonPaths, setJsonPaths] = useState(monitor.jsonPaths.join("\n"));
  const [ignorePatterns, setIgnorePatterns] = useState(monitor.ignorePatterns.join(", "));

  async function togglePause() {
    setBusy("pause");
    try {
      await fetch(`/api/monitors/${monitor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: monitor.status === "PAUSED" ? "ACTIVE" : "PAUSED" }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${monitor.name}"? This can't be undone.`)) return;
    setBusy("delete");
    try {
      await fetch(`/api/monitors/${monitor.id}`, { method: "DELETE" });
      router.push("/monitors");
    } finally {
      setBusy(null);
    }
  }

  async function saveEdit() {
    setSaving(true);
    setEditError(null);
    try {
      const response = await fetch(`/api/monitors/${monitor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          url,
          type,
          frequency,
          selector: type === "WEBPAGE" ? selector : "",
          jsonPaths: type === "API" ? jsonPaths.split(/[\n,]/).map((path) => path.trim()).filter(Boolean) : [],
          ignorePatterns: ignorePatterns.split(",").map((pattern) => pattern.trim()).filter(Boolean),
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw new Error(body?.error ?? "Could not save monitor.");
      setEditing(false);
      router.refresh();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Could not save monitor.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mb-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <StatusDot status={monitor.status} />
          <div>
            <h1 className="text-[19px] font-semibold text-[var(--foreground)]">{monitor.name}</h1>
            <p className="mono text-[13px] text-[var(--muted)]">{monitor.url}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setEditing(true)}
            disabled={busy !== null}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)] disabled:opacity-50"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button
            onClick={togglePause}
            disabled={busy !== null}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)] disabled:opacity-50"
          >
            {busy === "pause" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : monitor.status === "PAUSED" ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
            {monitor.status === "PAUSED" ? "Resume" : "Pause"}
          </button>
          <button
            onClick={handleDelete}
            disabled={busy !== null}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-50"
          >
            {busy === "delete" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Delete
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-2">
          <Field label="Name"><input value={name} onChange={(event) => setName(event.target.value)} className="field" /></Field>
          <Field label="URL"><input value={url} onChange={(event) => setUrl(event.target.value)} className="field mono" /></Field>
          <Field label="Type"><select value={type} onChange={(event) => setType(event.target.value as typeof type)} className="field"><option value="WEBPAGE">Webpage</option><option value="API">API</option></select></Field>
          <Field label="Frequency"><select value={frequency} onChange={(event) => setFrequency(event.target.value as typeof frequency)} className="field"><option value="MIN_5">Every 5 min</option><option value="MIN_15">Every 15 min</option><option value="HOURLY">Hourly</option><option value="DAILY">Daily</option></select></Field>
          {type === "WEBPAGE" ? (
            <Field label="CSS selector (optional)"><input value={selector} onChange={(event) => setSelector(event.target.value)} placeholder="main .pricing" className="field mono" /></Field>
          ) : (
            <Field label="JSON paths (one per line)"><textarea value={jsonPaths} onChange={(event) => setJsonPaths(event.target.value)} className="field mono" rows={2} /></Field>
          )}
          <Field label={type === "WEBPAGE" ? "Ignored CSS selectors (comma-separated)" : "Ignored JSON keys (comma-separated)"}><input value={ignorePatterns} onChange={(event) => setIgnorePatterns(event.target.value)} className="field mono" /></Field>
          <div className="col-span-full flex items-center justify-between gap-3">
            {editError ? <p className="text-[12px] text-[var(--danger)]">{editError}</p> : <span />}
            <div className="flex gap-2"><button onClick={() => setEditing(false)} disabled={saving} className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-[13px]"><X className="h-3.5 w-3.5" /> Cancel</button><button onClick={saveEdit} disabled={saving} className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[13px] font-medium text-white disabled:opacity-60">{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save changes</button></div>
          </div>
        </div>
      )}

      {monitor.lastError && (
        <div className="mt-3 rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-[12.5px] text-[var(--danger)]">
          Last error: {monitor.lastError}
        </div>
      )}

      <div className="mt-4 flex gap-6 border-t border-[var(--border)] pt-4 text-[13px]">
        <Stat label="Type">
          <TypeBadge type={monitor.type} />
        </Stat>
        <Stat label="Frequency">{FREQUENCY_LABEL[monitor.frequency]}</Stat>
        <Stat label="Last checked">{timeAgo(monitor.lastCheckedAt)}</Stat>
        <Stat label="Total checks">{monitor.totalChecks}</Stat>
        {monitor.selector && <Stat label="Selector"><span className="mono">{monitor.selector}</span></Stat>}
        {monitor.jsonPaths.length > 0 && (
          <Stat label="JSON paths"><span className="mono">{monitor.jsonPaths.join(", ")}</span></Stat>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-1.5 text-[12px] font-medium text-[var(--muted)]">{label}{children}</label>;
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-[var(--muted-2)]">{label}</div>
      <div className="mt-0.5 text-[var(--foreground)]">{children}</div>
    </div>
  );
}
