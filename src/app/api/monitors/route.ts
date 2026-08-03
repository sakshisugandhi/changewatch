import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { monitorLimitFor, effectivePlan } from "@/lib/plan-limits";

const VALID_TYPES = ["WEBPAGE", "API"] as const;
const VALID_FREQUENCIES = ["MIN_5", "MIN_15", "HOURLY", "DAILY"] as const;

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean);
}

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

  const selector = typeof body.selector === "string" ? body.selector.trim() : "";
  const jsonPaths = stringList(body.jsonPaths);
  if (body.type === "WEBPAGE" && jsonPaths.length > 0) {
    return NextResponse.json({ error: "JSON paths can only be used for API monitors." }, { status: 400 });
  }
  if (body.type === "API" && selector) {
    return NextResponse.json({ error: "CSS selectors can only be used for webpage monitors." }, { status: 400 });
  }

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
  const plan = effectivePlan(user);
  const limit = monitorLimitFor(plan);
  const existingCount = await prisma.monitor.count({ where: { userId: session.user.id } });
  if (existingCount >= limit) {
    return NextResponse.json(
      {
        error: `You've reached the ${plan.toLowerCase()} plan limit of ${limit} monitors. Upgrade to add more.`,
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
        ignorePatterns: stringList(body.ignorePatterns),
        selector: selector || null,
        jsonPaths,
      },
    });

    return NextResponse.json(monitor, { status: 201 });
  } catch (err) {
    console.error("Failed to create monitor:", err);
    return NextResponse.json({ error: "Failed to create monitor." }, { status: 500 });
  }
}
