-- Keep an accurate check count even when unchanged responses do not need a
-- duplicate Snapshot row.
ALTER TABLE "monitors" ADD COLUMN "checkCount" INTEGER NOT NULL DEFAULT 0;
