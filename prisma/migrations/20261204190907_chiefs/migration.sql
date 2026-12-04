-- CreateEnum
CREATE TYPE "RLevel" AS ENUM ('R5', 'R4', 'R3', 'R2', 'R1');

-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('main', 'farm');

-- CreateEnum
CREATE TYPE "ChiefStatus" AS ENUM ('active', 'casual', 'inactive', 'away');

-- CreateEnum
CREATE TYPE "Region" AS ENUM ('na_east', 'na_west', 'eu', 'asia', 'sa', 'oceania');

-- CreateTable
CREATE TABLE "Chief" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "rLevel" "RLevel" NOT NULL,
    "furnaceLevel" INTEGER NOT NULL,
    "power" BIGINT NOT NULL,
    "region" "Region" NOT NULL,
    "alliance" "AllianceKind" NOT NULL,
    "accountType" "AccountType" NOT NULL,
    "mainChiefId" UUID,
    "status" "ChiefStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Chief_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChiefNote" (
    "id" UUID NOT NULL,
    "chiefId" UUID NOT NULL,
    "authorId" UUID,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChiefNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Chief_gameId_key" ON "Chief"("gameId");

-- CreateIndex
CREATE INDEX "Chief_name_idx" ON "Chief"("name");

-- CreateIndex
CREATE INDEX "Chief_mainChiefId_idx" ON "Chief"("mainChiefId");

-- CreateIndex
CREATE INDEX "ChiefNote_chiefId_createdAt_idx" ON "ChiefNote"("chiefId", "createdAt");

-- AddForeignKey
ALTER TABLE "Chief" ADD CONSTRAINT "Chief_mainChiefId_fkey" FOREIGN KEY ("mainChiefId") REFERENCES "Chief"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiefNote" ADD CONSTRAINT "ChiefNote_chiefId_fkey" FOREIGN KEY ("chiefId") REFERENCES "Chief"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChiefNote" ADD CONSTRAINT "ChiefNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
