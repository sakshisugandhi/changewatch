import type { CheckFrequency } from "@prisma/client";

export const FREQUENCY_MS: Record<CheckFrequency, number> = {
  MIN_5: 5 * 60_000,
  MIN_15: 15 * 60_000,
  HOURLY: 60 * 60_000,
  DAILY: 24 * 60 * 60_000,
};
