import test from "node:test";
import assert from "node:assert/strict";
import { timeAgo } from "./format-time";

test("uses a provided reference time for deterministic relative formatting", () => {
  const iso = "2024-01-01T00:05:00.000Z";
  const referenceTime = new Date("2024-01-01T00:10:00.000Z").getTime();

  assert.equal(timeAgo(iso, referenceTime), "5 min ago");
});
