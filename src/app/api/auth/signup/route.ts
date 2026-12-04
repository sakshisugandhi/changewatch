import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { WAITLIST_MODE } from "@/lib/launch";

const MIN_PASSWORD_LENGTH = 8;

export async function POST(req: NextRequest) {
  if (WAITLIST_MODE) {
    return NextResponse.json({ error: "Sniffly is invite-only for now. Join the waitlist at sniffly.watch." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const email = (body?.email as string | undefined)?.trim().toLowerCase();
  const password = body?.password as string | undefined;
  const name = (body?.name as string | undefined)?.trim();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json(
      { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name: name || null },
  });

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
}
