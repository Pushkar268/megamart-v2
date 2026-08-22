/**
 * Platform admin API integration tests — real database, same conventions
 * as tenant-isolation.int-spec.ts. Run with:
 *   DATABASE_URL=postgresql://... pnpm --filter megamart-api test:integration
 */
import { ConflictException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PlatformService } from '../src/platform/platform.service';

const prisma = new PrismaClient();
const platform = new PlatformService(prisma as any);
const PREFIX = 'platform-test';

const createdTenantIds: string[] = [];

afterAll(async () => {
  await prisma.sale.deleteMany({ where: { store: { tenantId: { in: createdTenantIds } } } });
  await prisma.user.deleteMany({ where: { tenantId: { in: createdTenantIds } } });
  await prisma.store.deleteMany({ where: { tenantId: { in: createdTenantIds } } });
  await prisma.tenant.deleteMany({ where: { id: { in: createdTenantIds } } });
  await prisma.$disconnect();
});

describe('PlatformService — tenant onboarding flow', () => {
  it('creating a tenant also creates the full 6-role matrix for it', async () => {
    const tenant = await platform.createTenant({ name: `${PREFIX} Onboarding ${Date.now()}` });
    createdTenantIds.push(tenant.id);

    const roles = await prisma.role.findMany({ where: { tenantId: tenant.id } });
    expect(roles.map((r) => r.name).sort()).toEqual(
      ['CASHIER', 'INVENTORY_USER', 'REPORTING_USER', 'STORE_MANAGER', 'TENANT_ADMIN', 'TENANT_MANAGER'].sort(),
    );
  });

  it('rejects a duplicate tenant slug', async () => {
    const name = `${PREFIX} Dup ${Date.now()}`;
    const first = await platform.createTenant({ name });
    createdTenantIds.push(first.id);
    await expect(platform.createTenant({ name })).rejects.toBeInstanceOf(ConflictException);
  });

  it('creates a store under a tenant, and rejects a duplicate store code within it', async () => {
    const tenant = await platform.createTenant({ name: `${PREFIX} Stores ${Date.now()}` });
    createdTenantIds.push(tenant.id);

    const store = await platform.createStore(tenant.id, { name: 'Flagship', code: 'FS1' });
    expect(store.tenantId).toBe(tenant.id);

    await expect(platform.createStore(tenant.id, { name: 'Dupe', code: 'fs1' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('creates the first TENANT_ADMIN for a tenant, correctly scoped', async () => {
    const tenant = await platform.createTenant({ name: `${PREFIX} Admin ${Date.now()}` });
    createdTenantIds.push(tenant.id);

    const admin = await platform.createTenantAdmin(tenant.id, {
      fullName: 'First Admin',
      email: `${PREFIX}-admin-${Date.now()}@example.com`,
      password: 'Password1',
    });

    const dbUser = await prisma.user.findUnique({ where: { id: admin.id }, include: { role: true } });
    expect(dbUser?.tenantId).toBe(tenant.id);
    expect(dbUser?.role?.name).toBe('TENANT_ADMIN');
    expect(dbUser?.platformRoleId).toBeNull();
  });

  it('the platform dashboard aggregates real counts across tenants', async () => {
    const tenant = await platform.createTenant({ name: `${PREFIX} Dashboard ${Date.now()}` });
    createdTenantIds.push(tenant.id);
    await platform.createStore(tenant.id, { name: 'Store 1', code: 'D1' });

    const dashboard = await platform.dashboard();
    expect(dashboard.totalTenants).toBeGreaterThanOrEqual(createdTenantIds.length);
    expect(dashboard.tenants.some((t) => t.id === tenant.id && t.storeCount === 1)).toBe(true);
  });
});
