-- CreateEnum
CREATE TYPE "Gs1Source" AS ENUM ('OPEN_DATA', 'COMMUNITY', 'MANUAL', 'DATAKART');

-- CreateTable
CREATE TABLE "gs1_products" (
    "id" TEXT NOT NULL,
    "gtin" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "brandName" TEXT,
    "description" TEXT,
    "category" TEXT,
    "hsnCode" TEXT,
    "companyName" TEXT,
    "netContent" TEXT,
    "unitOfMeasure" TEXT,
    "mrp" DECIMAL(10,2),
    "imageUrl" TEXT,
    "source" "Gs1Source" NOT NULL DEFAULT 'OPEN_DATA',
    "confidenceScore" INTEGER NOT NULL DEFAULT 80,
    "rawResponse" JSONB,
    "lastSyncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gs1_products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "gs1_products_gtin_key" ON "gs1_products"("gtin");

-- CreateIndex
CREATE INDEX "gs1_products_brandName_idx" ON "gs1_products"("brandName");

-- CreateIndex
CREATE INDEX "gs1_products_productName_idx" ON "gs1_products"("productName");

-- CreateIndex
CREATE INDEX "gs1_products_hsnCode_idx" ON "gs1_products"("hsnCode");
