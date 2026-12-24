-- Counts sign-in attempts and similar in one place, however many servers are running.
CREATE TABLE "RateLimits" (
    "key" TEXT NOT NULL,
    "hits" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimits_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "RateLimits_resetAt_idx" ON "RateLimits"("resetAt");

-- One car can't have two open bookings for the same showroom and time, even if both arrive at once.
-- Prisma can't describe an index like this, so it exists only here.
CREATE UNIQUE INDEX "Bookings_open_slot_key" ON "Bookings"("carId", "showroomCity", "scheduledDate")
WHERE "status" IN ('PENDING', 'CONFIRMED');
