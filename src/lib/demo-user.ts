// Until auth (NextAuth/Clerk) is wired up, every monitor belongs to this
// single demo user. Create it with `npx prisma db seed`, then swap this
// constant for the real session user id once auth exists.
export const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";
