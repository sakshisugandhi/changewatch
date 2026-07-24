import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

interface Params {
  params: Promise<{ id: string }>;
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

  const monitor = await prisma.monitor.update({
    where: { id },
    data: {
      ...(body?.status ? { status: body.status } : {}),
      ...(body?.status === "ACTIVE" ? { consecutiveFails: 0, lastError: null } : {}),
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
