/**
 * seed.ts — dev seed for local Postgres
 * Run: pnpm db:seed (from packages/db)
 */

import { db } from "./index.js";
import { hashPassword } from "@megamart/auth";

async function main() {
  // Admin user
  await db.user.upsert({
    where: { email: "admin@megamart.local" },
    update: {},
    create: {
      email: "admin@megamart.local",
      name: "Admin",
      passwordHash: await hashPassword("Megamart@123"),
      role: "admin",
    },
  });

  // Sample category + products
  const grocery = await db.category.upsert({
    where: { name: "Grocery" },
    update: {},
    create: { name: "Grocery" },
  });

  await db.product.createMany({
    skipDuplicates: true,
    data: [
      { sku: "GRC-001", name: "Basmati Rice 5kg", price: 450, stock: 100, categoryId: grocery.id },
      { sku: "GRC-002", name: "Sunflower Oil 1L", price: 185, stock: 60, categoryId: grocery.id },
      { sku: "GRC-003", name: "Toor Dal 1kg", price: 120, stock: 80, categoryId: grocery.id },
    ],
  });

  console.log("✓ Seed complete");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
