-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "discordInviteUrl" TEXT,
ADD COLUMN     "logo" BYTEA,
ADD COLUMN     "logoType" TEXT,
ADD COLUMN     "logoUpdatedAt" TIMESTAMP(3);
