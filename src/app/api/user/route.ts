import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const VALID_NOTIFICATION_MODES = ["INSTANT", "DIGEST"] as const;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      timezone: true,
      notificationMode: true,
      slackWebhookUrl: true,
      webhookUrl: true,
    },
  });

  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  return NextResponse.json(user);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const data: Record<string, unknown> = {};

  if (typeof body.name === "string") data.name = body.name.trim() || null;
  if (typeof body.timezone === "string" && body.timezone.trim()) data.timezone = body.timezone.trim();

  if (body.notificationMode !== undefined) {
    if (!VALID_NOTIFICATION_MODES.includes(body.notificationMode)) {
      return NextResponse.json({ error: "Invalid notification mode." }, { status: 400 });
    }
    data.notificationMode = body.notificationMode;
  }

  if (body.slackWebhookUrl !== undefined) {
    const url = typeof body.slackWebhookUrl === "string" ? body.slackWebhookUrl.trim() : "";
    if (url && !url.startsWith("https://hooks.slack.com/")) {
      return NextResponse.json(
        { error: "Slack webhook URL should start with https://hooks.slack.com/" },
        { status: 400 }
      );
    }
    data.slackWebhookUrl = url || null;
  }

  if (body.webhookUrl !== undefined) {
    const url = typeof body.webhookUrl === "string" ? body.webhookUrl.trim() : "";
    if (url) {
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:") throw new Error("not https");
      } catch {
        return NextResponse.json({ error: "Webhook URL must be a valid HTTPS URL." }, { status: 400 });
      }
    }
    data.webhookUrl = url || null;
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      timezone: true,
      notificationMode: true,
      slackWebhookUrl: true,
      webhookUrl: true,
    },
  });

  return NextResponse.json(user);
}
