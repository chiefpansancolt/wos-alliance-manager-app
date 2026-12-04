-- CreateEnum
CREATE TYPE "EventScope" AS ENUM ('main', 'farm', 'both');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('upcoming', 'past');

-- CreateEnum
CREATE TYPE "Participation" AS ENUM ('always', 'usually', 'sometimes', 'rarely');

-- CreateTable
CREATE TABLE "Event" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "scope" "EventScope" NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'upcoming',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventSlot" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "minutes" INTEGER NOT NULL,
    "votes" INTEGER,
    "position" INTEGER NOT NULL,

    CONSTRAINT "EventSlot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventAssignment" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "chiefId" UUID NOT NULL,
    "slotId" UUID,
    "participation" "Participation",

    CONSTRAINT "EventAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Event_status_idx" ON "Event"("status");

-- CreateIndex
CREATE UNIQUE INDEX "EventSlot_eventId_minutes_key" ON "EventSlot"("eventId", "minutes");

-- CreateIndex
CREATE INDEX "EventAssignment_chiefId_idx" ON "EventAssignment"("chiefId");

-- CreateIndex
CREATE UNIQUE INDEX "EventAssignment_eventId_chiefId_key" ON "EventAssignment"("eventId", "chiefId");

-- AddForeignKey
ALTER TABLE "EventSlot" ADD CONSTRAINT "EventSlot_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAssignment" ADD CONSTRAINT "EventAssignment_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAssignment" ADD CONSTRAINT "EventAssignment_chiefId_fkey" FOREIGN KEY ("chiefId") REFERENCES "Chief"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventAssignment" ADD CONSTRAINT "EventAssignment_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "EventSlot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
