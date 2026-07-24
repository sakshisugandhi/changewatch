import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SAMPLE_DIFF = [
  { type: "context", text: "<div id=\"pricing\">" },
  { type: "remove", text: "  Pro plan: $29/mo" },
  { type: "add", text: "  Pro plan: $39/mo" },
  { type: "context", text: "</div>" },
];

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <h1 className="text-[34px] font-semibold leading-tight text-[var(--foreground)] md:text-[42px]">
            Know the moment anything changes
            <span className="block text-[var(--accent)]">— before your customers do.</span>
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-[var(--muted)]">
            Track competitor pricing, API responses, or policy pages automatically. ChangeWatch
            polls the pages you care about, ignores the noise, and alerts you the instant something
            real changes.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link
              href="/signup"
              className="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 text-[14px] font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Start monitoring free <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="rounded-lg px-5 py-3 text-[14px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)]"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-[12.5px] text-[var(--muted-2)]">
            No credit card required · 3 monitors free
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="mono ml-2 text-[11.5px] text-[var(--muted-2)]">
              competitor-pricing.com/plans
            </span>
          </div>
          <div className="mono overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)]">
            {SAMPLE_DIFF.map((line, i) => (
              <div
                key={i}
                className={`px-3 py-1.5 text-[12.5px] ${
                  line.type === "add"
                    ? "bg-[var(--diff-add-bg)] text-[var(--diff-add-text)]"
                    : line.type === "remove"
                      ? "bg-[var(--diff-del-bg)] text-[var(--diff-del-text)]"
                      : "text-[var(--muted)]"
                }`}
              >
                <span className="select-none opacity-60">
                  {line.type === "add" ? "+ " : line.type === "remove" ? "- " : "  "}
                </span>
                {line.text}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[12px] text-[var(--muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
            Change detected 4 minutes ago — alert sent
          </div>
        </div>
      </div>
    </section>
  );
}
