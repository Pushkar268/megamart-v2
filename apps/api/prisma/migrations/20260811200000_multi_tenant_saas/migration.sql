-- Multi-tenant SaaS migration
--
-- SAFE, DATA-PRESERVING pattern throughout: every new required column is
-- added nullable first, backfilled, then made NOT NULL. No existing row is
-- deleted. The only DROP is InventoryItem, whose rows are copied into the
-- new StoreInventory table first.
--
-- All existing data (the current single-business dataset) is assigned to a
-- new tenant "GBS Megamart" / "Store 1", per the documented migration
-- strategy. This is the only lossless assumption possible: the existing
-- data was never tagged with a location, so it cannot be split across
-- Store 2/3 automatically. Reconciling specific historical records to a
-- different store, if desired, is a manual follow-up, not part of this
-- migration.
--
-- A second tenant, "Subham Megamart", is seeded empty with its own 3
-- stores and full role set, ready for onboarding.

-- ── New enums ──────────────────────────────────────────────────────────────
CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "StoreStatus" AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE "RoleScope" AS ENUM ('TENANT', 'STORE');
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED');

-- ── New standalone tables ────────────────────────────────────────────────
CREATE TABLE "PlatformRole" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    CONSTRAINT "PlatformRole_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PlatformRole_name_key" ON "PlatformRole"("name");

CREATE TABLE "Tenant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Tenant_slug_key" ON "Tenant"("slug");

CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "address" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "status" "StoreStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Store_tenantId_idx" ON "Store"("tenantId");
CREATE UNIQUE INDEX "Store_tenantId_code_key" ON "Store"("tenantId", "code");
ALTER TABLE "Store" ADD CONSTRAINT "Store_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "Plan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "maxStores" INTEGER,
    "maxUsers" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Plan_name_key" ON "Plan"("name");

-- ── Seed: platform role, default plan, GBS Megamart + Subham Megamart tenants/stores ──
INSERT INTO "PlatformRole" ("id", "name") VALUES ('plat-role-super-user', 'SYSTEM_SUPER_USER');

INSERT INTO "Plan" ("id", "name", "maxStores", "maxUsers", "createdAt")
VALUES ('plan-standard', 'Standard', NULL, NULL, CURRENT_TIMESTAMP);

INSERT INTO "Tenant" ("id", "name", "slug", "status", "createdAt", "updatedAt") VALUES
  ('tenant-gbs-megamart', 'GBS Megamart', 'gbs-megamart', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('tenant-subham-megamart', 'Subham Megamart', 'subham-megamart', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO "Store" ("id", "tenantId", "name", "code", "timezone", "status", "createdAt", "updatedAt") VALUES
  ('store-gbs-1', 'tenant-gbs-megamart', 'Store 1', 'STORE-1', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('store-gbs-2', 'tenant-gbs-megamart', 'Store 2', 'STORE-2', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('store-gbs-3', 'tenant-gbs-megamart', 'Store 3', 'STORE-3', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('store-subham-1', 'tenant-subham-megamart', 'Store 1', 'STORE-1', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('store-subham-2', 'tenant-subham-megamart', 'Store 2', 'STORE-2', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('store-subham-3', 'tenant-subham-megamart', 'Store 3', 'STORE-3', 'Asia/Kolkata', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Role: convert from a flat global table to tenant-scoped ────────────────
-- Reuse the existing 3 role rows (their ids are already referenced by
-- User.roleId) as GBS Megamart's TENANT_ADMIN / STORE_MANAGER / CASHIER,
-- so existing users keep working without touching User rows at all.
ALTER TABLE "Role" ADD COLUMN "tenantId" TEXT;
ALTER TABLE "Role" ADD COLUMN "scope" "RoleScope";

UPDATE "Role" SET "tenantId" = 'tenant-gbs-megamart';
UPDATE "Role" SET "name" = 'TENANT_ADMIN', "scope" = 'TENANT' WHERE "name" = 'ADMIN';
UPDATE "Role" SET "name" = 'STORE_MANAGER', "scope" = 'STORE' WHERE "name" = 'MANAGER';
UPDATE "Role" SET "name" = 'CASHIER', "scope" = 'STORE' WHERE "name" = 'STAFF';
-- Any role row that wasn't one of the three known legacy names (custom role
-- added by hand in some environment) still gets tenantId set above; default
-- it to STORE scope so it fails safe (narrower access) rather than TENANT.
UPDATE "Role" SET "scope" = 'STORE' WHERE "scope" IS NULL;

ALTER TABLE "Role" ALTER COLUMN "tenantId" SET NOT NULL;
ALTER TABLE "Role" ALTER COLUMN "scope" SET NOT NULL;
DROP INDEX "Role_name_key";
CREATE INDEX "Role_tenantId_idx" ON "Role"("tenantId");
CREATE UNIQUE INDEX "Role_tenantId_name_key" ON "Role"("tenantId", "name");
ALTER TABLE "Role" ADD CONSTRAINT "Role_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Fill out the full 6-role matrix for both tenants. Uses ON CONFLICT DO
-- NOTHING rather than assuming GBS already has TENANT_ADMIN/STORE_MANAGER/
-- CASHIER from the rename above — that rename only affects rows if legacy
-- ADMIN/MANAGER/STAFF rows actually existed (true for a real environment
-- with existing users, but NOT true when this migration runs against a
-- brand-new, empty database, e.g. a fresh dev/CI/test environment — that
-- case must still end up with the full role set for both tenants).
INSERT INTO "Role" ("id", "tenantId", "name", "scope") VALUES
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'TENANT_ADMIN', 'TENANT'),
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'TENANT_MANAGER', 'TENANT'),
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'STORE_MANAGER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'CASHIER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'INVENTORY_USER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-gbs-megamart', 'REPORTING_USER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'TENANT_ADMIN', 'TENANT'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'TENANT_MANAGER', 'TENANT'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'STORE_MANAGER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'CASHIER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'INVENTORY_USER', 'STORE'),
  (gen_random_uuid()::text, 'tenant-subham-megamart', 'REPORTING_USER', 'STORE')
ON CONFLICT ("tenantId", "name") DO NOTHING;

-- ── User: add platform/tenant authority split ───────────────────────────────
-- platformRoleId and tenantId are BOTH nullable in the application schema
-- (a user has exactly one of the two — see the CHECK constraint below).
-- Existing users are tenant users, so they get backfilled to GBS Megamart;
-- roleId was already required and is untouched.
ALTER TABLE "User" ADD COLUMN "platformRoleId" TEXT;
ALTER TABLE "User" ADD COLUMN "tenantId" TEXT;
ALTER TABLE "User" ALTER COLUMN "roleId" DROP NOT NULL;

UPDATE "User" SET "tenantId" = 'tenant-gbs-megamart';

CREATE INDEX "User_tenantId_idx" ON "User"("tenantId");
CREATE INDEX "User_platformRoleId_idx" ON "User"("platformRoleId");
ALTER TABLE "User" ADD CONSTRAINT "User_platformRoleId_fkey" FOREIGN KEY ("platformRoleId") REFERENCES "PlatformRole"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "User" ADD CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Structural guarantee (not just app-level convention): a user is either
-- platform staff (platformRoleId set, tenantId NULL) or a tenant user
-- (tenantId set, platformRoleId NULL) — never both, never neither.
ALTER TABLE "User" ADD CONSTRAINT "user_platform_xor_tenant_check" CHECK (
  ("platformRoleId" IS NOT NULL AND "tenantId" IS NULL)
  OR
  ("platformRoleId" IS NULL AND "tenantId" IS NOT NULL)
);

-- No account is auto-promoted to SYSTEM_SUPER_USER by this migration —
-- that is a deliberate, separate decision (see seed script / runbook),
-- not something to guess inside a schema migration.

-- ── UserStore: assign existing STORE-scope users to Store 1 ────────────────
CREATE TABLE "UserStore" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserStore_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "UserStore_storeId_idx" ON "UserStore"("storeId");
CREATE UNIQUE INDEX "UserStore_userId_storeId_key" ON "UserStore"("userId", "storeId");
ALTER TABLE "UserStore" ADD CONSTRAINT "UserStore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserStore" ADD CONSTRAINT "UserStore_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "UserStore" ("id", "userId", "storeId", "createdAt")
SELECT gen_random_uuid()::text, u."id", 'store-gbs-1', CURRENT_TIMESTAMP
FROM "User" u
JOIN "Role" r ON u."roleId" = r."id"
WHERE r."scope" = 'STORE';

-- ── Category / Product / Barcode / Customer / Supplier: tenant-scope ───────
ALTER TABLE "Category" ADD COLUMN "tenantId" TEXT;
UPDATE "Category" SET "tenantId" = 'tenant-gbs-megamart';
ALTER TABLE "Category" ALTER COLUMN "tenantId" SET NOT NULL;
DROP INDEX "Category_name_key";
CREATE INDEX "Category_tenantId_idx" ON "Category"("tenantId");
CREATE UNIQUE INDEX "Category_tenantId_name_key" ON "Category"("tenantId", "name");
ALTER TABLE "Category" ADD CONSTRAINT "Category_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Product" ADD COLUMN "tenantId" TEXT;
UPDATE "Product" SET "tenantId" = 'tenant-gbs-megamart';
ALTER TABLE "Product" ALTER COLUMN "tenantId" SET NOT NULL;
DROP INDEX "Product_sku_key";
CREATE INDEX "Product_tenantId_idx" ON "Product"("tenantId");
CREATE UNIQUE INDEX "Product_tenantId_sku_key" ON "Product"("tenantId", "sku");
ALTER TABLE "Product" ADD CONSTRAINT "Product_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Barcode" ADD COLUMN "tenantId" TEXT;
UPDATE "Barcode" SET "tenantId" = 'tenant-gbs-megamart';
ALTER TABLE "Barcode" ALTER COLUMN "tenantId" SET NOT NULL;
DROP INDEX "Barcode_value_key";
CREATE INDEX "Barcode_productId_idx" ON "Barcode"("productId");
CREATE UNIQUE INDEX "Barcode_tenantId_value_key" ON "Barcode"("tenantId", "value");
ALTER TABLE "Barcode" ADD CONSTRAINT "Barcode_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Customer" ADD COLUMN "tenantId" TEXT;
UPDATE "Customer" SET "tenantId" = 'tenant-gbs-megamart';
ALTER TABLE "Customer" ALTER COLUMN "tenantId" SET NOT NULL;
DROP INDEX "Customer_mobile_key";
CREATE INDEX "Customer_tenantId_idx" ON "Customer"("tenantId");
CREATE UNIQUE INDEX "Customer_tenantId_mobile_key" ON "Customer"("tenantId", "mobile");
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Supplier" ADD COLUMN "tenantId" TEXT;
UPDATE "Supplier" SET "tenantId" = 'tenant-gbs-megamart';
ALTER TABLE "Supplier" ALTER COLUMN "tenantId" SET NOT NULL;
DROP INDEX "Supplier_gstNo_key";
CREATE INDEX "Supplier_tenantId_idx" ON "Supplier"("tenantId");
CREATE UNIQUE INDEX "Supplier_tenantId_gstNo_key" ON "Supplier"("tenantId", "gstNo");
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── InventoryBatch / StockAdjustment / Sale / PurchaseOrder: store-scope ────
ALTER TABLE "InventoryBatch" ADD COLUMN "storeId" TEXT;
UPDATE "InventoryBatch" SET "storeId" = 'store-gbs-1';
ALTER TABLE "InventoryBatch" ALTER COLUMN "storeId" SET NOT NULL;
CREATE INDEX "InventoryBatch_storeId_idx" ON "InventoryBatch"("storeId");
CREATE INDEX "InventoryBatch_productId_idx" ON "InventoryBatch"("productId");
ALTER TABLE "InventoryBatch" ADD CONSTRAINT "InventoryBatch_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "StockAdjustment" ADD COLUMN "storeId" TEXT;
UPDATE "StockAdjustment" SET "storeId" = 'store-gbs-1';
ALTER TABLE "StockAdjustment" ALTER COLUMN "storeId" SET NOT NULL;
CREATE INDEX "StockAdjustment_storeId_idx" ON "StockAdjustment"("storeId");
CREATE INDEX "StockAdjustment_productId_idx" ON "StockAdjustment"("productId");
ALTER TABLE "StockAdjustment" ADD CONSTRAINT "StockAdjustment_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Sale" ADD COLUMN "storeId" TEXT;
UPDATE "Sale" SET "storeId" = 'store-gbs-1';
ALTER TABLE "Sale" ALTER COLUMN "storeId" SET NOT NULL;
DROP INDEX "Sale_invoiceNo_key";
CREATE INDEX "Sale_storeId_createdAt_idx" ON "Sale"("storeId", "createdAt");
CREATE UNIQUE INDEX "Sale_storeId_invoiceNo_key" ON "Sale"("storeId", "invoiceNo");
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PurchaseOrder" ADD COLUMN "storeId" TEXT;
UPDATE "PurchaseOrder" SET "storeId" = 'store-gbs-1';
ALTER TABLE "PurchaseOrder" ALTER COLUMN "storeId" SET NOT NULL;
DROP INDEX "PurchaseOrder_poNumber_key";
CREATE INDEX "PurchaseOrder_storeId_idx" ON "PurchaseOrder"("storeId");
CREATE UNIQUE INDEX "PurchaseOrder_storeId_poNumber_key" ON "PurchaseOrder"("storeId", "poNumber");
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── InventoryItem → StoreInventory (data copied, not dropped blind) ────────
CREATE TABLE "StoreInventory" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "reorderLevel" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StoreInventory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "StoreInventory_storeId_idx" ON "StoreInventory"("storeId");
CREATE UNIQUE INDEX "StoreInventory_productId_storeId_key" ON "StoreInventory"("productId", "storeId");
ALTER TABLE "StoreInventory" ADD CONSTRAINT "StoreInventory_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "StoreInventory" ADD CONSTRAINT "StoreInventory_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "StoreInventory" ("id", "storeId", "productId", "quantity", "reorderLevel", "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, 'store-gbs-1', "productId", "quantity", "reorderLevel", "createdAt", "updatedAt"
FROM "InventoryItem";

ALTER TABLE "InventoryItem" DROP CONSTRAINT "InventoryItem_productId_fkey";
DROP TABLE "InventoryItem";

-- ── Audit / SaaS config / subscription scaffolding (new, empty) ────────────
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "storeId" TEXT,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "result" TEXT NOT NULL,
    "metadata" JSONB,
    "correlationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_tenantId_createdAt_idx" ON "AuditLog"("tenantId", "createdAt");
CREATE INDEX "AuditLog_storeId_createdAt_idx" ON "AuditLog"("storeId", "createdAt");
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "TenantConfig" (
    "tenantId" TEXT NOT NULL,
    "businessName" TEXT,
    "logoUrl" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "taxConfig" JSONB,
    "receiptSettings" JSONB,
    "businessHours" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TenantConfig_pkey" PRIMARY KEY ("tenantId")
);
ALTER TABLE "TenantConfig" ADD CONSTRAINT "TenantConfig_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "FeatureFlag" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FeatureFlag_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FeatureFlag_tenantId_key_key" ON "FeatureFlag"("tenantId", "key");
ALTER TABLE "FeatureFlag" ADD CONSTRAINT "FeatureFlag_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Subscription" (
    "tenantId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
    "trialEndsAt" TIMESTAMP(3),
    "currentPeriodEnd" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("tenantId")
);
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "Subscription" ("tenantId", "planId", "status", "createdAt", "updatedAt") VALUES
  ('tenant-gbs-megamart', 'plan-standard', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('tenant-subham-megamart', 'plan-standard', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Drop the DB-level defaults on @updatedAt columns added above for INSERT
-- convenience during this migration's seeding — Prisma manages @updatedAt
-- at the client layer, so match its expected schema exactly (no drift).
ALTER TABLE "FeatureFlag" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "Store" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "StoreInventory" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "Subscription" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "Tenant" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "TenantConfig" ALTER COLUMN "updatedAt" DROP DEFAULT;
