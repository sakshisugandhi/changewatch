import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@changewatch.local";
const DEMO_PASSWORD = "changeme123"; // dev-only — log in with this after seeding

async function main() {
  const passwordHash = await hash(DEMO_PASSWORD, 12);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { passwordHash },
    create: {
      email: DEMO_EMAIL,
      name: "Demo User",
      passwordHash,
    },
  });

  const monitors = [
    {
      name: "Competitor Pricing",
      url: "competitor-pricing.com/plans",
      type: "WEBPAGE" as const,
      frequency: "HOURLY" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: minutesAgo(4),
      lastChangedAt: daysAgo(2),
    },
    {
      name: "Stripe Products API",
      url: "api.stripe.com/v1/products",
      type: "API" as const,
      frequency: "HOURLY" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: minutesAgo(12),
      lastChangedAt: hoursAgo(5),
    },
    {
      name: "GitHub REST Docs",
      url: "docs.github.com/en/rest",
      type: "WEBPAGE" as const,
      frequency: "DAILY" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: hoursAgo(1),
      lastChangedAt: daysAgo(9),
    },
    {
      name: "OpenAI Models",
      url: "api.openai.com/v1/models",
      type: "API" as const,
      frequency: "MIN_15" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: minutesAgo(8),
      lastChangedAt: daysAgo(3),
    },
    {
      name: "Vercel Changelog",
      url: "vercel.com/changelog",
      type: "WEBPAGE" as const,
      frequency: "DAILY" as const,
      status: "PAUSED" as const,
      lastCheckedAt: daysAgo(3),
      lastChangedAt: daysAgo(12),
    },
    {
      name: "AWS Service Health",
      url: "status.aws.amazon.com",
      type: "WEBPAGE" as const,
      frequency: "MIN_5" as const,
      status: "ERROR" as const,
      lastCheckedAt: minutesAgo(2),
      lastChangedAt: null,
      lastError: "Fetch timed out after 10s",
    },
    {
      name: "Twilio API Root",
      url: "api.twilio.com/2010-04-01",
      type: "API" as const,
      frequency: "HOURLY" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: minutesAgo(34),
      lastChangedAt: daysAgo(6),
    },
    {
      name: "Linear Pricing",
      url: "linear.app/pricing",
      type: "WEBPAGE" as const,
      frequency: "HOURLY" as const,
      status: "ACTIVE" as const,
      lastCheckedAt: hoursAgo(1),
      lastChangedAt: daysAgo(21),
    },
  ];

  // Idempotent: clear this demo user's existing monitors first so re-running
  // the seed script doesn't pile up duplicates.
  await prisma.monitor.deleteMany({ where: { userId: user.id } });

  for (const m of monitors) {
    await prisma.monitor.create({ data: { ...m, userId: user.id } });
  }

  console.log(`Seeded ${monitors.length} monitors for ${user.email}`);
  console.log(`Log in with: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

function minutesAgo(n: number) {
  return new Date(Date.now() - n * 60_000);
}
function hoursAgo(n: number) {
  return new Date(Date.now() - n * 3_600_000);
}
function daysAgo(n: number) {
  return new Date(Date.now() - n * 86_400_000);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
