-- CreateEnum
CREATE TYPE "ThemePref" AS ENUM ('system', 'light', 'dark');

-- CreateEnum
CREATE TYPE "DateFormatPref" AS ENUM ('iso', 'us', 'eu');

-- CreateEnum
CREATE TYPE "NumberFormatPref" AS ENUM ('comma', 'dot', 'space');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dateFormat" "DateFormatPref" NOT NULL DEFAULT 'iso',
ADD COLUMN     "language" TEXT NOT NULL DEFAULT 'en',
ADD COLUMN     "numberFormat" "NumberFormatPref" NOT NULL DEFAULT 'comma',
ADD COLUMN     "theme" "ThemePref" NOT NULL DEFAULT 'system',
ADD COLUMN     "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "twoFactorLastStep" INTEGER,
ADD COLUMN     "twoFactorSecretEncrypted" TEXT;

-- CreateTable
CREATE TABLE "RecoveryCode" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "codeHash" TEXT NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecoveryCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RecoveryCode_userId_codeHash_key" ON "RecoveryCode"("userId", "codeHash");

-- AddForeignKey
ALTER TABLE "RecoveryCode" ADD CONSTRAINT "RecoveryCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
