import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{ id: string }>;
}

const VALID_TYPES = ["WEBPAGE", "API"] as const;
const VALID_FREQUENCIES = ["MIN_5", "MIN_15", "HOURLY", "DAILY"] as const;

function stringList(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) return null;
  return value.map((item) => item.trim()).filter(Boolean);
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await params;
  const monitor = await prisma.monitor.findFirst({ where: { id, userId: session.user.id } });
  if (!monitor) return NextResponse.json({ error: "Monitor not found." }, { status: 404 });
  return NextResponse.json(monitor);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);

  const existing = await prisma.monitor.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Monitor not found." }, { status: 404 });

  if (body?.status && !["ACTIVE", "PAUSED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  if (body?.type !== undefined && !VALID_TYPES.includes(body.type)) {
    return NextResponse.json({ error: "Invalid monitor type." }, { status: 400 });
  }
  if (body?.frequency !== undefined && !VALID_FREQUENCIES.includes(body.frequency)) {
    return NextResponse.json({ error: "Invalid check frequency." }, { status: 400 });
  }
  if (body?.name !== undefined && (typeof body.name !== "string" || !body.name.trim())) {
    return NextResponse.json({ error: "A monitor name is required." }, { status: 400 });
  }
  if (body?.url !== undefined && (typeof body.url !== "string" || !body.url.trim())) {
    return NextResponse.json({ error: "A URL is required." }, { status: 400 });
  }

  const type = body?.type ?? existing.type;
  const selector = body?.selector === undefined ? existing.selector : typeof body.selector === "string" ? body.selector.trim() || null : null;
  const jsonPaths = body?.jsonPaths === undefined ? existing.jsonPaths : stringList(body.jsonPaths);
  const ignorePatterns = body?.ignorePatterns === undefined ? existing.ignorePatterns : stringList(body.ignorePatterns);
  if (!jsonPaths || !ignorePatterns) return NextResponse.json({ error: "Invalid monitor configuration." }, { status: 400 });
  if (type === "WEBPAGE" && jsonPaths.length > 0) return NextResponse.json({ error: "JSON paths can only be used for API monitors." }, { status: 400 });
  if (type === "API" && selector) return NextResponse.json({ error: "CSS selectors can only be used for webpage monitors." }, { status: 400 });

  const monitor = await prisma.monitor.update({
    where: { id },
    data: {
      ...(body?.status ? { status: body.status } : {}),
      ...(body?.status === "ACTIVE" ? { consecutiveFails: 0, lastError: null } : {}),
      ...(body?.name !== undefined ? { name: body.name.trim() } : {}),
      ...(body?.url !== undefined ? { url: body.url.trim() } : {}),
      ...(body?.type !== undefined ? { type } : {}),
      ...(body?.frequency !== undefined ? { frequency: body.frequency } : {}),
      ...(body?.selector !== undefined || body?.type !== undefined ? { selector: type === "WEBPAGE" ? selector : null } : {}),
      ...(body?.jsonPaths !== undefined || body?.type !== undefined ? { jsonPaths: type === "API" ? jsonPaths : [] } : {}),
      ...(body?.ignorePatterns !== undefined ? { ignorePatterns } : {}),
    },
  });

  return NextResponse.json(monitor);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.monitor.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Monitor not found." }, { status: 404 });

  await prisma.monitor.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
