/**
 * Creates a TENANT_ADMIN user for a tenant.
 *
 * Tenants, stores, and the full role set are seeded by the
 * 20260811200000_multi_tenant_saas migration, not by this script — this
 * only creates the first login for a given tenant, which the migration
 * deliberately does NOT do for you (see the migration's comments on why
 * no account is auto-promoted).
 *
 * Usage:
 *   TENANT_SLUG=gbs-megamart ADMIN_EMAIL=admin@megamart.com ADMIN_PASSWORD=... \
 *     npx ts-node scripts/seed-admin.ts
 */
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenantSlug = process.env.TENANT_SLUG || 'gbs-megamart';
  const email = process.env.ADMIN_EMAIL || 'admin@megamart.com';
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error('ADMIN_PASSWORD is required (no default — never seed a guessable password)');
  }

  const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
  if (!tenant) throw new Error(`Tenant not found: ${tenantSlug}`);

  const role = await prisma.role.findUnique({
    where: { tenantId_name: { tenantId: tenant.id, name: 'TENANT_ADMIN' } },
  });
  if (!role) throw new Error(`TENANT_ADMIN role not found for tenant ${tenantSlug}`);

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    console.log('User already exists:', email);
    return;
  }

  const hash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      tenantId: tenant.id,
      roleId: role.id,
      fullName: 'Admin',
      email,
      passwordHash: hash,
      status: 'ACTIVE',
    },
  });

  console.log(`TENANT_ADMIN created for ${tenantSlug}:`, email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
