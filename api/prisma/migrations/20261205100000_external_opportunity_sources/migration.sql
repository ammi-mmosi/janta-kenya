ALTER TABLE "Opportunity"
ADD COLUMN "sourceName" TEXT,
ADD COLUMN "sourceUrl" TEXT,
ADD COLUMN "postedAt" TIMESTAMP(3),
ADD COLUMN "sourceCheckedAt" TIMESTAMP(3),
ADD COLUMN "expiresAt" TIMESTAMP(3);
