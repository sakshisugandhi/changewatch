import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { PlanTier, SubscriptionStatus } from "@prisma/client";

// Razorpay subscription webhook. Configure this URL (https://yourdomain.com/api/billing/webhook)
// in Dashboard > Settings > Webhooks, subscribed to the "subscription.*" events,
// and put the webhook secret you set there into RAZORPAY_WEBHOOK_SECRET.
// Docs: https://razorpay.com/docs/webhooks/

// Maps Razorpay subscription.status values to our SubscriptionStatus enum.
const STATUS_MAP: Record<string, SubscriptionStatus> = {
  created: "CREATED",
  authenticated: "CREATED",
  active: "ACTIVE",
  pending: "PENDING",
  halted: "HALTED",
  cancelled: "CANCELLED",
  completed: "COMPLETED",
};

function verifySignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  // Lengths must match for timingSafeEqual, otherwise it throws — mismatched
  // length just means "not equal" for our purposes.
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signature);
  if (expectedBuf.length !== actualBuf.length) return false;
  return timingSafeEqual(expectedBuf, actualBuf);
}

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not set — rejecting webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // IMPORTANT: read the raw text body for signature verification. Don't call
  // request.json() first — re-serializing would change the bytes and break
  // the HMAC check.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody);
  const eventType: string = event.event;
  const subscriptionEntity = event.payload?.subscription?.entity;

  if (!subscriptionEntity?.id) {
    // Not a subscription event we care about (e.g. payment.*) — ack it so
    // Razorpay doesn't keep retrying.
    return NextResponse.json({ received: true });
  }

  const user = await prisma.user.findUnique({
    where: { razorpaySubscriptionId: subscriptionEntity.id },
  });
  if (!user) {
    console.warn(`Webhook for unknown subscription ${subscriptionEntity.id} (event: ${eventType})`);
    return NextResponse.json({ received: true });
  }

  const status = STATUS_MAP[subscriptionEntity.status as string] ?? user.subscriptionStatus;
  const currentPeriodEnd = subscriptionEntity.current_end
    ? new Date(subscriptionEntity.current_end * 1000)
    : user.currentPeriodEnd;

  // Only flip the user's plan tier to the paid plan once Razorpay confirms
  // the subscription is actually active/charged — never optimistically on
  // "created". On cancellation/halt, drop them back to Free so limits kick
  // back in.
  let plan: PlanTier = user.plan;
  if (eventType === "subscription.activated" || eventType === "subscription.charged") {
    const targetPlan = subscriptionEntity.notes?.targetPlan as PlanTier | undefined;
    if (targetPlan === "PRO" || targetPlan === "TEAM") plan = targetPlan;
  } else if (
    eventType === "subscription.cancelled" ||
    eventType === "subscription.halted" ||
    eventType === "subscription.completed"
  ) {
    plan = "FREE";
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { plan, subscriptionStatus: status, currentPeriodEnd },
  });

  return NextResponse.json({ received: true });
}
