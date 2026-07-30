import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string; eventId: string }>;
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id, eventId } = await params;
  const event = await prisma.changeEvent.findFirst({
    where: { id: eventId, monitorId: id, monitor: { userId: session.user.id } },
    include: { oldSnapshot: true, newSnapshot: true },
  });
  if (!event || !event.oldSnapshot) return NextResponse.json({ error: "Change event not found." }, { status: 404 });

  return NextResponse.json({
    id: event.id,
    oldContent: event.oldSnapshot.rawContent,
    newContent: event.newSnapshot.rawContent,
  });
}
