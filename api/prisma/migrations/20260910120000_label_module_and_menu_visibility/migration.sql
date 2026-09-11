CREATE TYPE "LabelConnectionType" AS ENUM ('USB', 'NETWORK', 'BLUETOOTH', 'OTHER');

ALTER TABLE "Product" ADD COLUMN "availableInMenu" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "LabelPrinter" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "connectionType" "LabelConnectionType" NOT NULL,
  "identifier" TEXT NOT NULL,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LabelPrinter_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "LabelPrinter_tenantId_active_idx" ON "LabelPrinter"("tenantId", "active");
CREATE TABLE "LabelTemplate" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "widthMm" DOUBLE PRECISION NOT NULL DEFAULT 100,
  "heightMm" DOUBLE PRECISION NOT NULL DEFAULT 50,
  "content" JSONB,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LabelTemplate_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "LabelTemplate_tenantId_active_idx" ON "LabelTemplate"("tenantId", "active");
CREATE TABLE "LabelSettings" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "printerId" TEXT,
  "templateId" TEXT,
  "defaultCopies" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LabelSettings_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LabelSettings_tenantId_key" ON "LabelSettings"("tenantId");
CREATE UNIQUE INDEX "LabelSettings_printerId_key" ON "LabelSettings"("printerId");
CREATE UNIQUE INDEX "LabelSettings_templateId_key" ON "LabelSettings"("templateId");
ALTER TABLE "LabelPrinter" ADD CONSTRAINT "LabelPrinter_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LabelTemplate" ADD CONSTRAINT "LabelTemplate_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LabelSettings" ADD CONSTRAINT "LabelSettings_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LabelSettings" ADD CONSTRAINT "LabelSettings_printerId_fkey" FOREIGN KEY ("printerId") REFERENCES "LabelPrinter"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LabelSettings" ADD CONSTRAINT "LabelSettings_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "LabelTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
