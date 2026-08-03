import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { razorpay } from "@/lib/razorpay";
import {
  RAZORPAY_PLAN_ID,
  RAZORPAY_BILLING_MODE,
  ONE_TIME_AMOUNT_PAISE,
} from "@/lib/plan-limits";

const UPGRADABLE_PLANS = ["PRO", "TEAM"] as const;
type UpgradablePlan = (typeof UPGRADABLE_PLANS)[number];

function isUpgradablePlan(value: unknown): value is UpgradablePlan {
  return typeof value === "string" && (UPGRADABLE_PLANS as readonly string[]).includes(value);
}

// Kicks off a Razorpay charge for the signed-in user. Two modes, controlled
// by RAZORPAY_BILLING_MODE in .env:
//  - "subscription" (default, the real thing): creates a Razorpay
//    Subscription and hands back a subscription_id for Checkout. Requires
//    Razorpay to have activated recurring payments on your account.
//  - "one_time" (fallback while KYC/activation is pending): creates a
//    Razorpay Order for a single charge and hands back an order_id. Grants
//    the plan for ONE_TIME_VALIDITY_DAYS with no auto-renewal — see
//    /api/billing/verify-order, which is what actually grants the plan
//    after payment, since one-time Orders have no subscription webhooks.
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const targetPlan = body?.plan;
  if (!isUpgradablePlan(targetPlan)) {
    return NextResponse.json({ error: "plan must be 'PRO' or 'TEAM'" }, { status: 400 });
  }

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });

  if (user.plan === targetPlan && user.subscriptionStatus === "ACTIVE") {
    return NextResponse.json({ error: "You're already on this plan." }, { status: 400 });
  }

  try {
    // Reuse the Razorpay customer if we already created one for this user,
    // otherwise create one now. Shared by both modes.
    let razorpayCustomerId = user.razorpayCustomerId;
    if (!razorpayCustomerId) {
      const customer = await razorpay.customers.create({
        name: user.name ?? user.email,
        email: user.email,
        fail_existing: 0, // if a customer with this email already exists on the account, reuse it
      });
      razorpayCustomerId = customer.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { razorpayCustomerId },
      });
    }

    if (RAZORPAY_BILLING_MODE === "one_time") {
      const amount = ONE_TIME_AMOUNT_PAISE[targetPlan];
      if (!amount) {
        return NextResponse.json(
          {
            error: `Missing one-time amount for ${targetPlan}. Set RAZORPAY_ONE_TIME_AMOUNT_${targetPlan} (in paise) in .env.`,
          },
          { status: 500 }
        );
      }

      const order = await razorpay.orders.create({
        amount,
        currency: "INR",
        notes: { userId: user.id, targetPlan },
      });

      return NextResponse.json({
        mode: "one_time",
        orderId: order.id,
        amount,
        keyId: process.env.RAZORPAY_KEY_ID,
        prefill: { email: user.email, name: user.name ?? undefined },
      });
    }

    // subscription mode
    const planId = RAZORPAY_PLAN_ID[targetPlan];
    if (!planId) {
      return NextResponse.json(
        { error: `Missing Razorpay plan id for ${targetPlan}. Set RAZORPAY_PLAN_ID_${targetPlan} in .env.` },
        { status: 500 }
      );
    }

    // total_count is required by the API even for "until cancelled" plans —
    // 120 monthly cycles (10 years) is the common workaround; the sub still
    // renews automatically each cycle until the customer or you cancel it.
    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: 120,
      notes: { userId: user.id, targetPlan },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        razorpaySubscriptionId: subscription.id,
        subscriptionStatus: "CREATED",
      },
    });

    return NextResponse.json({
      mode: "subscription",
      subscriptionId: subscription.id,
      keyId: process.env.RAZORPAY_KEY_ID,
      prefill: { email: user.email, name: user.name ?? undefined },
    });
  } catch (err) {
    console.error("Razorpay checkout error:", err);
    return NextResponse.json({ error: "Could not start checkout. Please try again." }, { status: 502 });
  }
}
