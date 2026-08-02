// Single source of truth for plan limits and Razorpay plan wiring. The
// Billing page (display), the Add Monitor API route (enforcement), and the
// Razorpay checkout route (which plan_id to subscribe to) all import from
// here, so they can't drift out of sync.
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

// Razorpay Plan IDs (created once in the Razorpay Dashboard under
// Subscriptions > Plans, or via the Plans API) — NOT the same thing as our
// PlanTier enum. One Razorpay "Plan" = one price + billing interval.
export const RAZORPAY_PLAN_ID: Partial<Record<Exclude<PlanTier, "FREE">, string>> = {
  PRO: process.env.RAZORPAY_PLAN_ID_PRO,
  TEAM: process.env.RAZORPAY_PLAN_ID_TEAM,
};

export const PLAN_DISPLAY: Record<PlanTier, { name: string; price: string; period: string }> = {
  FREE: { name: "Free", price: "$0", period: "forever" },
  PRO: { name: "Pro", price: "$19", period: "/month" },
  TEAM: { name: "Team", price: "$49", period: "/month" },
};

