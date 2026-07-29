import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { FREE_MONITOR_LIMIT } from "@/lib/plan-limits";

const VALID_TYPES = ["WEBPAGE", "API"] as const;
const VALID_FREQUENCIES = ["MIN_5", "MIN_15", "HOURLY", "DAILY"] as const;

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const monitors = await prisma.monitor.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(monitors);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);

  if (!body || typeof body.url !== "string" || !body.url.trim()) {
    return NextResponse.json({ error: "URL is required." }, { status: 400 });
  }
  if (!VALID_TYPES.includes(body.type)) {
    return NextResponse.json({ error: "Invalid monitor type." }, { status: 400 });
  }
  if (!VALID_FREQUENCIES.includes(body.frequency)) {
    return NextResponse.json({ error: "Invalid check frequency." }, { status: 400 });
  }

  const existingCount = await prisma.monitor.count({ where: { userId: session.user.id } });
  if (existingCount >= FREE_MONITOR_LIMIT) {
    return NextResponse.json(
      {
        error: `You've reached the free plan limit of ${FREE_MONITOR_LIMIT} monitors. Upgrade to add more.`,
      },
      { status: 403 }
    );
  }

  try {
    const monitor = await prisma.monitor.create({
      data: {
        userId: session.user.id,
        name: (body.name as string)?.trim() || body.url.trim(),
        url: body.url.trim(),
        type: body.type,
        frequency: body.frequency,
        ignorePatterns: Array.isArray(body.ignorePatterns) ? body.ignorePatterns : [],
        selector: typeof body.selector === "string" ? body.selector : null,
      },
    });

    return NextResponse.json(monitor, { status: 201 });
  } catch (err) {
    console.error("Failed to create monitor:", err);
    return NextResponse.json({ error: "Failed to create monitor." }, { status: 500 });
  }
}
