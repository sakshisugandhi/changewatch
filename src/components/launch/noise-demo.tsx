"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mail, RotateCcw, Sparkles } from "lucide-react";
import { Arrow } from "./doodles";

/**
 * The product's whole idea in one interaction: an API response changes in ten
 * places, only two matter. Click keys (or "Ignore the noise") to filter, the
 * same thing Sniffly's ignore patterns do. Plays itself once if untouched.
 */

interface Row {
  path: string;
  from: string;
  to: string;
  /** The ignore key that hides this row; undefined = a real change. */
  key?: string;
}

const ROWS: Row[] = [
  { path: "meta.requestId", from: '"req_8f2a1c"', to: '"req_c91b7e"', key: "requestId" },
  { path: "plans.pro.price", from: "29", to: "39" },
  { path: "meta.timestamp", from: '"2026-12-05T09:14:02Z"', to: '"2026-12-05T09:19:02Z"', key: "timestamp" },
  { path: "meta.etag", from: '"W/a81f"', to: '"W/b920"', key: "etag" },
  { path: "meta.traceId", from: '"7c1e-49aa"', to: '"d02f-83b1"', key: "traceId" },
  { path: "rateLimit.remaining", from: "4981", to: "4980", key: "rateLimit" },
  { path: "rateLimit.reset", from: "1796465400", to: "1796465700", key: "rateLimit" },
  { path: "plans.pro.features[2]", from: '"Unlimited seats"', to: "(removed)" },
  { path: "page.cursor", from: '"eyJwIjoy"', to: '"eyJwIjoz"', key: "cursor" },
];

const KEYS = ["requestId", "timestamp", "etag", "traceId", "rateLimit", "cursor"];

export function NoiseDemo() {
  const [ignored, setIgnored] = useState<string[]>([]);
  const [touched, setTouched] = useState(false);
  const touchedRef = useRef(false);

  // Untouched? Ignore the keys one by one so the page is never static.
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    KEYS.forEach((k, i) => {
      timers.push(
        setTimeout(() => {
          if (!touchedRef.current) setIgnored((cur) => (cur.includes(k) ? cur : [...cur, k]));
        }, 3600 + i * 550)
      );
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  function interact() {
    touchedRef.current = true;
    setTouched(true);
  }

  function toggle(k: string) {
    interact();
    setIgnored((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));
  }

  const allIgnored = ignored.length === KEYS.length;
  const visible = ROWS.filter((r) => !r.key || !ignored.includes(r.key)).length;
  const clean = visible === 2;

  return (
    <div className="relative mx-auto w-full max-w-[1320px]">
      {!touched && ignored.length === 0 && (
        <div className="pointer-events-none absolute -top-12 right-[18%] z-20 hidden items-end gap-1 lg:flex">
          <span className="font-hand -rotate-3 pb-4 text-[26px] leading-none text-ink">click the keys to ignore them</span>
          <Arrow className="h-11 w-14 rotate-[100deg]" />
        </div>
      )}

      <div className="relative z-10 overflow-hidden rounded-[26px] border border-ink/90 bg-ink text-paper shadow-[0_50px_90px_-45px_rgba(26,23,20,0.6),0_0_0_8px_rgba(255,255,255,0.55)]">
        {/* title bar */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/10 px-5 py-3.5">
          <div className="flex gap-1.5">
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <p className="mono text-[12.5px] text-paper/70">
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-paper">GET</span> api.fieldnote.app/v2/plans
          </p>
          <p className="mono ml-auto text-[11.5px] text-paper/45">checked every 5 min · 2 versions compared</p>
        </div>

        <div className="grid lg:grid-cols-[1.45fr_1fr]">
          {/* ---------- the diff ---------- */}
          <div className="border-b border-white/10 p-5 sm:p-7 lg:border-b-0 lg:border-r">
            <ul className="mono text-[12.5px] leading-relaxed sm:text-[13px]">
              {ROWS.map((r) => {
                const hidden = !!r.key && ignored.includes(r.key);
                return (
                  <li
                    key={r.path}
                    className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out ${
                      hidden ? "mb-0 grid-rows-[0fr] opacity-0" : "mb-1.5 grid-rows-[1fr] opacity-100"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`rounded-lg border px-3 py-2 ${
                          r.key ? "border-white/10 bg-white/[0.04]" : "border-butter/60 bg-butter/10"
                        }`}
                      >
                        <p className={r.key ? "text-paper/55" : "font-medium text-butter"}>{r.path}</p>
                        <p className="mt-0.5 break-all">
                          <span className="text-[#ff9b8a] line-through decoration-[#ff9b8a]/50">{r.from}</span>
                          <span className="px-2 text-paper/40">→</span>
                          <span className="text-[#9be3a1]">{r.to}</span>
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ---------- controls + verdict ---------- */}
          <div className="flex flex-col gap-5 p-5 sm:p-7">
            <div>
              <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-paper/45">Ignore keys</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {KEYS.map((k) => {
                  const on = ignored.includes(k);
                  return (
                    <button
                      key={k}
                      onClick={() => toggle(k)}
                      aria-pressed={on}
                      className={`mono rounded-lg border px-2.5 py-1.5 text-[12px] transition active:scale-95 ${
                        on
                          ? "border-butter bg-butter text-ink"
                          : "border-white/20 text-paper/80 hover:border-white/50 hover:text-paper"
                      }`}
                    >
                      {on && <Check className="-mt-0.5 mr-1 inline h-3 w-3" />}
                      {k}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => {
                  interact();
                  setIgnored(allIgnored ? [] : KEYS);
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink transition hover:bg-butter active:scale-95"
              >
                {allIgnored ? <RotateCcw className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                {allIgnored ? "Reset" : "Ignore the noise"}
              </button>
            </div>

            <div
              className={`mt-auto rounded-2xl border p-4 transition-colors duration-500 ${
                clean ? "border-[#9be3a1]/40 bg-[#9be3a1]/10" : "border-[#ff9b8a]/35 bg-[#ff9b8a]/10"
              }`}
              role="status"
            >
              <p className="font-display text-[44px] leading-none">
                {visible}
                <span className="ml-2 text-[20px] text-paper/60">{visible === 1 ? "change" : "changes"}</span>
              </p>
              {clean ? (
                <>
                  <p className="mt-2 text-[14px] leading-snug text-paper/85">
                    Only what matters is left: the price went up and a feature was removed.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-paper/70">
                    <span className="flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1">
                      <Mail className="h-3 w-3" /> Email
                    </span>
                    <span className="rounded-full border border-white/20 px-2.5 py-1">Slack</span>
                    <span className="rounded-full border border-white/20 px-2.5 py-1">Webhook</span>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-[14px] leading-snug text-paper/75">
                  {visible} changes since the last check. Which of these would you actually act on?
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
