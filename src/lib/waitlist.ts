import { prisma } from "@/lib/prisma";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

const ATTEMPTS = 3;

/**
 * Saves an email to the waitlist. Joining twice with the same email is fine.
 * Retries a couple of times on connection hiccups (a sleeping database, a
 * dropped lookup) so a visitor's signup isn't lost to a one-off blip.
 */
export async function joinWaitlist(email: string, source?: string | null) {
  for (let attempt = 1; ; attempt++) {
    try {
      await prisma.waitlistEntry.create({ data: { email, source: source?.slice(0, 64) ?? null } });
      return;
    } catch (err) {
      // P2002 = unique violation: already on the list (or a double-click race).
      if ((err as { code?: string }).code === "P2002") return;
      if (attempt >= ATTEMPTS) throw err;
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
}
