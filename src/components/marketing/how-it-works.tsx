import { Link2, Clock, BellRing } from "lucide-react";

const STEPS = [
  { icon: Link2, title: "Add a URL", description: "Paste any webpage or API endpoint. Scope it to the exact element or field you care about." },
  { icon: Clock, title: "We check it on schedule", description: "Every 5 minutes to daily — your call. We fetch, extract, and hash the content each time." },
  { icon: BellRing, title: "Get notified with a diff", description: "The moment something real changes, you get an email with a clean, color-coded diff." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="text-center text-[26px] font-semibold text-[var(--foreground)]">How it works</h2>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="relative text-center">
            {i < STEPS.length - 1 && (
              <div className="absolute right-[-16px] top-6 hidden h-px w-8 bg-[var(--border)] md:block" />
            )}
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
              <step.icon className="h-5 w-5 text-[var(--accent)]" />
            </div>
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">
              {i + 1}. {step.title}
            </h3>
            <p className="mx-auto mt-2 max-w-xs text-[13.5px] leading-relaxed text-[var(--muted)]">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
