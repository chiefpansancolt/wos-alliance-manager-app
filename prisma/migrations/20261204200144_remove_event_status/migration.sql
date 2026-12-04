/*
  Warnings:

  - You are about to drop the column `status` on the `Event` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Event_status_idx";

-- AlterTable
ALTER TABLE "Event" DROP COLUMN "status";

-- DropEnum
DROP TYPE "EventStatus";
