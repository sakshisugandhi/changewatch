import { TrendingUp, Webhook, ScrollText, Tag } from "lucide-react";

const USE_CASES = [
  {
    icon: TrendingUp,
    title: "Competitor Tracking",
    description: "Get notified the moment a competitor changes pricing, features, or messaging.",
  },
  {
    icon: Webhook,
    title: "API Monitoring",
    description: "Catch breaking changes in third-party API responses before they break your app.",
  },
  {
    icon: ScrollText,
    title: "Policy & Compliance",
    description: "Know when a vendor's Terms of Service or Privacy Policy changes.",
  },
  {
    icon: Tag,
    title: "Price Tracking",
    description: "Watch product pages for price drops, stock changes, or promo updates.",
  },
];

export function UseCases() {
  return (
    <section id="use-cases" className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="text-center text-[26px] font-semibold text-[var(--foreground)]">
        Built for anything that changes without warning
      </h2>
      <div className="mt-10 grid gap-4 md:grid-cols-4">
        {USE_CASES.map((useCase) => (
          <div
            key={useCase.title}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
              <useCase.icon className="h-4.5 w-4.5 text-[var(--accent)]" />
            </div>
            <h3 className="text-[14.5px] font-semibold text-[var(--foreground)]">{useCase.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
              {useCase.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
