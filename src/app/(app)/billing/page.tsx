import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { monitorLimitFor, PLAN_DISPLAY, effectivePlan } from "@/lib/plan-limits";
import { UpgradeButton } from "@/components/billing/upgrade-button";
import type { PlanTier } from "@prisma/client";

export const dynamic = "force-dynamic";

const PLANS: Array<{ tier: PlanTier; features: string[]; highlight?: boolean }> = [
  { tier: "FREE", features: ["3 monitors", "Hourly checks", "Email alerts", "7-day history"] },
  {
    tier: "PRO",
    features: ["25 monitors", "5-minute checks", "Slack + email alerts", "Unlimited history", "Public share links"],
    highlight: true,
  },
  {
    tier: "TEAM",
    features: ["Unlimited monitors", "5-minute checks", "Shared workspaces", "Webhook integrations", "Priority support"],
  },
];

export default async function BillingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
  const currentTier = effectivePlan(user);
  const isOneTimeGrant = currentTier !== "FREE" && !user.razorpaySubscriptionId;
  const monitorCount = await prisma.monitor.count({ where: { userId: session.user.id } });
  const monitorLimit = monitorLimitFor(currentTier);
  const usagePercent = Number.isFinite(monitorLimit)
    ? Math.min(100, Math.round((monitorCount / monitorLimit) * 100))
    : 0;
  const currentPlanDisplay = PLAN_DISPLAY[currentTier];

  return (
    <div className="px-8 py-6">
      <h1 className="mb-6 text-[20px] font-semibold text-[var(--foreground)]">Billing</h1>

      {/* Current plan + usage */}
      <div className="mb-8 max-w-2xl rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[13px] text-[var(--muted)]">Current plan</div>
            <div className="text-[16px] font-semibold text-[var(--foreground)]">{currentPlanDisplay.name}</div>
          </div>
          <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--accent)]">
            {currentTier === "FREE" ? "Active" : (user.subscriptionStatus ?? "Active")}
          </span>
        </div>
        {isOneTimeGrant && user.currentPeriodEnd && (
          <p className="mt-2 text-[12px] text-[var(--muted)]">
            One-time grant, valid until {user.currentPeriodEnd.toLocaleDateString()} — no auto-renewal, you'll need
            to upgrade again before then to keep access.
          </p>
        )}

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
            <span className="text-[var(--muted)]">Monitors used</span>
            <span className="font-medium text-[var(--foreground)]">
              {Number.isFinite(monitorLimit) ? `${monitorCount} of ${monitorLimit}` : `${monitorCount} (unlimited)`}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-sunken)]">
            <div
              className={`h-full rounded-full ${usagePercent >= 100 ? "bg-[var(--danger)]" : "bg-[var(--accent)]"}`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          {usagePercent >= 100 && (
            <p className="mt-2 text-[12.5px] font-medium text-[var(--danger)]">
              You&apos;ve used all your free monitors. Upgrade to add more.
            </p>
          )}
        </div>
      </div>

      {/* Plan comparison */}
      <h2 className="mb-3 text-[14px] font-semibold text-[var(--foreground)]">Available plans</h2>
      <div className="grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const display = PLAN_DISPLAY[plan.tier];
          const isCurrent = plan.tier === currentTier;
          const buttonClassName = `mt-5 w-full rounded-lg px-4 py-2 text-[13px] font-medium ${
            isCurrent
              ? "cursor-not-allowed bg-[var(--surface-sunken)] text-[var(--muted)]"
              : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
          }`;

          return (
            <div
              key={plan.tier}
              className={`relative rounded-xl border p-5 ${
                plan.highlight ? "border-[var(--accent)]" : "border-[var(--border)]"
              } bg-[var(--surface)]`}
            >
              {plan.highlight && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Most popular
                </span>
              )}
              <div className="text-[13.5px] font-semibold text-[var(--foreground)]">{display.name}</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-[22px] font-semibold text-[var(--foreground)]">{display.price}</span>
                <span className="text-[12.5px] text-[var(--muted)]">{display.period}</span>
              </div>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[12.5px] text-[var(--foreground)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
                    {f}
                  </li>
                ))}
              </ul>
              {plan.tier === "FREE" ? (
                <button disabled={isCurrent} className={buttonClassName}>
                  {isCurrent ? "Current plan" : "Downgrade — contact support"}
                </button>
              ) : isCurrent ? (
                <button disabled className={buttonClassName}>
                  Current plan
                </button>
              ) : (
                <UpgradeButton plan={plan.tier} className={buttonClassName}>
                  Upgrade to {display.name}
                </UpgradeButton>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 max-w-4xl text-[12.5px] text-[var(--muted-2)]">
        Payments are processed by Razorpay. You&apos;ll be redirected to a secure Razorpay Checkout window to
        complete your subscription.
      </p>
    </div>
  );
}
