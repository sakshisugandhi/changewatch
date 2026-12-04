import { NextRequest, NextResponse } from "next/server";
import { joinWaitlist, normalizeEmail } from "@/lib/waitlist";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  // Honeypot: real users never see or fill the `website` field.
  if (body?.website) return NextResponse.json({ ok: true });

  const email = normalizeEmail(body?.email);
  if (!email) {
    return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  }

  try {
    await joinWaitlist(email, typeof body?.source === "string" ? body.source : null);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[waitlist] join failed", err);
    return NextResponse.json({ error: "Something went wrong. Try again in a moment." }, { status: 500 });
  }
}
