import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ONE_TIME_VALIDITY_DAYS } from "@/lib/plan-limits";
import type { PlanTier } from "@prisma/client";

// Only relevant in RAZORPAY_BILLING_MODE=one_time. Razorpay's Checkout
// widget returns razorpay_order_id/razorpay_payment_id/razorpay_signature to
// the browser on success — this route re-verifies that signature server-side
// (never trust the client-reported "success" alone) using HMAC-SHA256 with
// your key secret, exactly as Razorpay's docs specify for Orders:
// https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/build-integration/#step-5-verify-payment-signature
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, targetPlan } = body ?? {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment verification fields" }, { status: 400 });
  }
  if (targetPlan !== "PRO" && targetPlan !== "TEAM") {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    console.error("RAZORPAY_KEY_SECRET is not set.");
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const expected = createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(String(razorpay_signature));
  const valid =
    expectedBuf.length === actualBuf.length && timingSafeEqual(expectedBuf, actualBuf);

  if (!valid) {
    console.warn(`Invalid payment signature for order ${razorpay_order_id}, user ${session.user.id}`);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  const plan: PlanTier = targetPlan;
  const currentPeriodEnd = new Date(Date.now() + ONE_TIME_VALIDITY_DAYS * 24 * 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      plan,
      subscriptionStatus: "ACTIVE",
      currentPeriodEnd,
      // razorpaySubscriptionId intentionally left untouched/null — that's
      // how effectivePlan() in plan-limits.ts tells a one-time grant apart
      // from a real subscription.
    },
  });

  return NextResponse.json({ ok: true, plan, currentPeriodEnd });
}
