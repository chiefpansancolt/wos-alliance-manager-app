-- CreateTable
CREATE TABLE "Responsibility" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Responsibility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResponsibilityAssignment" (
    "responsibilityId" UUID NOT NULL,
    "chiefId" UUID NOT NULL,

    CONSTRAINT "ResponsibilityAssignment_pkey" PRIMARY KEY ("responsibilityId","chiefId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Responsibility_name_key" ON "Responsibility"("name");

-- CreateIndex
CREATE INDEX "ResponsibilityAssignment_chiefId_idx" ON "ResponsibilityAssignment"("chiefId");

-- AddForeignKey
ALTER TABLE "ResponsibilityAssignment" ADD CONSTRAINT "ResponsibilityAssignment_responsibilityId_fkey" FOREIGN KEY ("responsibilityId") REFERENCES "Responsibility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponsibilityAssignment" ADD CONSTRAINT "ResponsibilityAssignment_chiefId_fkey" FOREIGN KEY ("chiefId") REFERENCES "Chief"("id") ON DELETE CASCADE ON UPDATE CASCADE;
