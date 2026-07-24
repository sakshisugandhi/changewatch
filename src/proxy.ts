import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Deliberately built from the edge-safe `authConfig` (no Prisma import chain)
// rather than the full `auth` export from "@/lib/auth" — that one pulls in
// Prisma via the Credentials provider, and Prisma's `pg` driver uses Node's
// `crypto` module, which the Edge runtime (where middleware always runs)
// does not support. See auth.config.ts for why the split exists.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/monitors/:path*", "/dashboard/:path*", "/settings/:path*", "/billing/:path*"],
};
