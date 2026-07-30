"use client";

import { useState } from "react";
import { User, Bell, Loader2, Check } from "lucide-react";
import type { UserSettings } from "@/lib/types";

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

export function SettingsTabs({ initial }: { initial: UserSettings }) {
  const [tab, setTab] = useState<"profile" | "notifications">("profile");

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex gap-1 border-b border-[var(--border)]">
        <TabButton active={tab === "profile"} onClick={() => setTab("profile")} icon={User}>
          Profile
        </TabButton>
        <TabButton active={tab === "notifications"} onClick={() => setTab("notifications")} icon={Bell}>
          Notifications
        </TabButton>
      </div>

      {tab === "profile" ? <ProfileForm initial={initial} /> : <NotificationsForm initial={initial} />}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
        active
          ? "border-[var(--accent)] text-[var(--foreground)]"
          : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}

function useSaveSettings() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(payload: Record<string, unknown>) {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to save.");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return { save, saving, saved, error };
}

function SaveButton({ saving, saved }: { saving: boolean; saved: boolean }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
    >
      {saving ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : saved ? (
        <Check className="h-3.5 w-3.5" />
      ) : null}
      {saved ? "Saved" : "Save changes"}
    </button>
  );
}

function ProfileForm({ initial }: { initial: UserSettings }) {
  const [name, setName] = useState(initial.name ?? "");
  const [timezone, setTimezone] = useState(initial.timezone);
  const { save, saving, saved, error } = useSaveSettings();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save({ name, timezone });
      }}
      className="space-y-4"
    >
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          placeholder="Your name"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">Email</label>
        <input
          type="email"
          value={initial.email}
          disabled
          className="mono w-full cursor-not-allowed rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] px-3 py-2 text-[13.5px] text-[var(--muted)]"
        />
        <p className="mt-1 text-[12px] text-[var(--muted-2)]">Email changes aren&apos;t supported yet.</p>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">Timezone</label>
        <select
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13.5px] outline-none focus:border-[var(--accent)]"
        >
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[12px] text-[var(--muted-2)]">Used to display check times in your local time.</p>
      </div>

      {error && <p className="text-[12.5px] font-medium text-[var(--danger)]">{error}</p>}

      <SaveButton saving={saving} saved={saved} />
    </form>
  );
}

function NotificationsForm({ initial }: { initial: UserSettings }) {
  const [mode, setMode] = useState(initial.notificationMode);
  const [slackUrl, setSlackUrl] = useState(initial.slackWebhookUrl ?? "");
  const [webhookUrl, setWebhookUrl] = useState(initial.webhookUrl ?? "");
  const { save, saving, saved, error } = useSaveSettings();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save({ notificationMode: mode, slackWebhookUrl: slackUrl, webhookUrl });
      }}
      className="space-y-5"
    >
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          Email alert frequency
        </label>
        <div className="space-y-2">
          <RadioCard
            checked={mode === "INSTANT"}
            onClick={() => setMode("INSTANT")}
            title="Instant"
            description="Get an email the moment a change is detected."
          />
          <RadioCard
            checked={mode === "DIGEST"}
            onClick={() => setMode("DIGEST")}
            title="Daily digest"
            description="Get one summary email per day instead of one per change."
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          Generic webhook URL <span className="text-[var(--muted-2)] font-normal">(optional)</span>
        </label>
        <input
          type="url"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://example.com/change-events"
          className="mono w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
        <p className="mt-1 text-[12px] text-[var(--muted-2)]">
          Receive a structured JSON event payload in any HTTPS-compatible service.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--foreground)]">
          Slack webhook URL <span className="text-[var(--muted-2)] font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={slackUrl}
          onChange={(e) => setSlackUrl(e.target.value)}
          placeholder="https://hooks.slack.com/services/..."
          className="mono w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
        <p className="mt-1 text-[12px] text-[var(--muted-2)]">
          Get change alerts posted to a Slack channel in addition to email.
        </p>
      </div>

      {error && <p className="text-[12.5px] font-medium text-[var(--danger)]">{error}</p>}

      <SaveButton saving={saving} saved={saved} />
    </form>
  );
}

function RadioCard({
  checked,
  onClick,
  title,
  description,
}: {
  checked: boolean;
  onClick: () => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
        checked ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--border)] hover:bg-[var(--surface-sunken)]"
      }`}
    >
      <span
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
          checked ? "border-[var(--accent)]" : "border-[var(--border)]"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />}
      </span>
      <span>
        <span className="block text-[13.5px] font-medium text-[var(--foreground)]">{title}</span>
        <span className="block text-[12.5px] text-[var(--muted)]">{description}</span>
      </span>
    </button>
  );
}
