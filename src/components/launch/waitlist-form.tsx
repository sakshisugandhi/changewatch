"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export function WaitlistForm({ source, size = "lg" }: { source: string; size?: "lg" | "md" }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, website }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.error ?? "Something went wrong.");
      setJoined(true);
      setState("idle");
    } catch (err) {
      setError((err as Error).message);
      setState("error");
    }
  }

  if (joined) return <Joined />;

  const tall = size === "lg";
  return (
    <form onSubmit={submit} className="w-full max-w-[460px] xl:max-w-[540px] 2xl:max-w-[600px]">
      <div
        className={`flex items-center gap-1.5 rounded-full border border-line bg-white p-1.5 shadow-[0_1px_0_rgba(26,23,20,0.04),0_12px_32px_-12px_rgba(26,23,20,0.18)] transition focus-within:border-ink/30 focus-within:ring-4 focus-within:ring-butter/50`}
      >
        <label htmlFor={`email-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`email-${source}`}
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`min-w-0 flex-1 bg-transparent pl-4 text-[15px] text-ink outline-none placeholder:text-ink-3 ${tall ? "h-11" : "h-10"}`}
        />
        <input
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className={`group flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-5 text-[14px] font-medium text-paper transition hover:bg-brand disabled:opacity-70 ${tall ? "h-11" : "h-10"}`}
        >
          {state === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Join the waitlist
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
      <p className={`mt-3 pl-4 text-[13px] ${error ? "text-rose" : "text-ink-3"}`} role={error ? "alert" : undefined}>
        {error ?? "No spam. One email when Sniffly is ready."}
      </p>
    </form>
  );
}

function Joined() {
  return (
    <div
      role="status"
      className="rise flex w-full max-w-[460px] xl:max-w-[540px] 2xl:max-w-[600px] items-center gap-4 rounded-3xl border border-line bg-white p-5 text-left shadow-[0_18px_40px_-20px_rgba(26,23,20,0.25)]"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
        <Check className="h-5 w-5" />
      </span>
      <div>
        <p className="font-display text-[26px] leading-none text-ink">You&apos;re on the list.</p>
        <p className="mt-1.5 text-[14px] text-ink-2">We&apos;ll email you once, when Sniffly is ready. 🐾</p>
      </div>
    </div>
  );
}
