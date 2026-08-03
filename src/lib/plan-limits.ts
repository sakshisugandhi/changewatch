// Single source of truth for plan limits and Razorpay wiring. The Billing
// page (display), the Add Monitor API route (enforcement), and the Razorpay
// checkout route (subscription vs one-time, which plan/amount) all import
// from here, so they can't drift out of sync.
import type { PlanTier } from "@prisma/client";

export const FREE_MONITOR_LIMIT = 3;

export const MONITOR_LIMITS: Record<PlanTier, number> = {
  FREE: FREE_MONITOR_LIMIT,
  PRO: 25,
  TEAM: Infinity,
};

export function monitorLimitFor(plan: PlanTier): number {
  return MONITOR_LIMITS[plan];
}

// "subscription" = Razorpay Subscriptions (true auto-recurring, requires
// Razorpay to have activated recurring payments on your account — this is
// what you want to end up on).
// "one_time" = Razorpay Orders API, a single charge that manually grants the
// plan for ONE_TIME_VALIDITY_DAYS. No auto-renewal — the user has to click
// Upgrade again before it lapses. Use this as a fallback while your account
// is still going through Video KYC / recurring-payments activation.
export const RAZORPAY_BILLING_MODE: "subscription" | "one_time" =
  process.env.RAZORPAY_BILLING_MODE === "one_time" ? "one_time" : "subscription";

export const ONE_TIME_VALIDITY_DAYS = 30;

// Razorpay Plan IDs (Dashboard > Subscriptions > Plans) — only used in
// "subscription" mode.
export const RAZORPAY_PLAN_ID: Partial<Record<Exclude<PlanTier, "FREE">, string>> = {
  PRO: process.env.RAZORPAY_PLAN_ID_PRO,
  TEAM: process.env.RAZORPAY_PLAN_ID_TEAM,
};

// Amounts in paise (smallest INR unit) for the Orders API — only used in
// "one_time" mode. Keep these in sync with whatever you set as the actual
// Plan price in the Dashboard, e.g. ₹1,800/mo => 180000.
export const ONE_TIME_AMOUNT_PAISE: Partial<Record<Exclude<PlanTier, "FREE">, number>> = {
  PRO: process.env.RAZORPAY_ONE_TIME_AMOUNT_PRO
    ? Number(process.env.RAZORPAY_ONE_TIME_AMOUNT_PRO)
    : undefined,
  TEAM: process.env.RAZORPAY_ONE_TIME_AMOUNT_TEAM
    ? Number(process.env.RAZORPAY_ONE_TIME_AMOUNT_TEAM)
    : undefined,
};

export const PLAN_DISPLAY: Record<PlanTier, { name: string; price: string; period: string }> = {
  FREE: { name: "Free", price: "₹0", period: "forever" },
  PRO: { name: "Pro", price: "₹1,800", period: "/month" },
  TEAM: { name: "Team", price: "₹4,700", period: "/month" },
};

// In "one_time" mode a paid plan isn't truly recurring — it just has an
// expiry date. This resolves what plan/limits should actually apply RIGHT
// NOW, factoring in that expiry. In "subscription" mode this just returns
// the stored plan, since Razorpay's webhooks keep it accurate in real time.
export function effectivePlan(user: {
  plan: PlanTier;
  currentPeriodEnd: Date | null;
  razorpaySubscriptionId: string | null;
}): PlanTier {
  if (user.plan === "FREE") return "FREE";
  if (user.razorpaySubscriptionId) return user.plan; // real subscription — trust webhook-maintained state
  // one-time grant — check it hasn't lapsed
  if (user.currentPeriodEnd && user.currentPeriodEnd.getTime() > Date.now()) return user.plan;
  return "FREE";
}
