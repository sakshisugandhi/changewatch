import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["3 monitors", "Hourly checks", "Email alerts", "7-day history"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    features: ["25 monitors", "5-minute checks", "Slack + email alerts", "Unlimited history", "Public share links"],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$49",
    period: "/month",
    features: ["Unlimited monitors", "5-minute checks", "Shared workspaces", "Webhook integrations", "Priority support"],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="text-center text-[26px] font-semibold text-[var(--foreground)]">
        Simple, transparent pricing
      </h2>
      <p className="mx-auto mt-2 max-w-md text-center text-[13.5px] text-[var(--muted)]">
        Start free. Upgrade when you need more monitors or faster checks.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-6 ${
              plan.highlighted
                ? "border-[var(--accent)] bg-[var(--surface)] shadow-md ring-1 ring-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            {plan.highlighted && (
              <span className="mb-3 inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                Most popular
              </span>
            )}
            <h3 className="text-[15px] font-semibold text-[var(--foreground)]">{plan.name}</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-[30px] font-semibold text-[var(--foreground)]">{plan.price}</span>
              <span className="text-[13px] text-[var(--muted)]">{plan.period}</span>
            </div>
            <ul className="mt-5 space-y-2.5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-[13px] text-[var(--foreground)]">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className={`mt-6 block rounded-lg px-4 py-2.5 text-center text-[13.5px] font-medium ${
                plan.highlighted
                  ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                  : "border border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--surface-sunken)]"
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
