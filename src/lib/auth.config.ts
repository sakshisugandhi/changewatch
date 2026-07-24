import type { NextAuthConfig } from "next-auth";

const PROTECTED_PREFIXES = ["/monitors", "/dashboard", "/settings", "/billing"];

/**
 * This config must stay free of anything that pulls in Node.js-only modules
 * (Prisma, bcryptjs, etc.) — it's imported directly by middleware.ts, which
 * runs on the Edge runtime. The real Credentials provider (which needs
 * Prisma + bcrypt) lives in `auth.ts` instead, which only runs in the
 * Node.js runtime (API routes, server components).
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  // Needed so Auth.js trusts the Host header it sees behind Vercel's (or any)
  // reverse proxy in production — without this, callback URLs can resolve
  // incorrectly once deployed.
  trustHost: true,
  providers: [], // real providers are added on top of this config in auth.ts
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
    authorized({ auth, request }) {
      const isProtected = PROTECTED_PREFIXES.some((prefix) =>
        request.nextUrl.pathname.startsWith(prefix)
      );
      if (!isProtected) return true;
      return !!auth?.user;
    },
  },
};
