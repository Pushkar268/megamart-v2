/**
 * Promotes an existing tenant user to SYSTEM_SUPER_USER — the deliberate,
 * explicit follow-up step the multi-tenant migration does NOT perform
 * automatically (see 20260811200000_multi_tenant_saas/migration.sql).
 *
 * This is a genuine privilege escalation to platform-wide authority.
 * Run it deliberately, once, against the account you intend to operate
 * the SaaS platform with — not as part of routine deployment.
 *
 * Usage:
 *   ADMIN_EMAIL=you@yourcompany.com npx ts-node scripts/promote-platform-admin.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) throw new Error('ADMIN_EMAIL is required');

  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) throw new Error(`User not found: ${email}`);
  if (user.platformRoleId) {
    console.log('User is already a platform user:', email);
    return;
  }

  const platformRole = await prisma.platformRole.findUnique({ where: { name: 'SYSTEM_SUPER_USER' } });
  if (!platformRole) throw new Error('SYSTEM_SUPER_USER platform role not found — did the migration run?');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      platformRoleId: platformRole.id,
      // Platform and tenant authority are mutually exclusive (see the
      // user_platform_xor_tenant_check CHECK constraint) — clearing these
      // is required, not optional, for the update to succeed.
      tenantId: null,
      roleId: null,
    },
  });

  console.log('Promoted to SYSTEM_SUPER_USER:', email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
