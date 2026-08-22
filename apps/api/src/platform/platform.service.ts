import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { CreateTenantAdminDto } from './dto/create-tenant-admin.dto';

// The standard role set every tenant gets, per the approved role matrix.
// Kept in one place so platform-created tenants and the original migration
// stay consistent — this is the single source of truth for "what roles
// does a new tenant start with".
const DEFAULT_TENANT_ROLES: { name: string; scope: 'TENANT' | 'STORE' }[] = [
  { name: 'TENANT_ADMIN', scope: 'TENANT' },
  { name: 'TENANT_MANAGER', scope: 'TENANT' },
  { name: 'STORE_MANAGER', scope: 'STORE' },
  { name: 'CASHIER', scope: 'STORE' },
  { name: 'INVENTORY_USER', scope: 'STORE' },
  { name: 'REPORTING_USER', scope: 'STORE' },
];

function slugify(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class PlatformService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Tenants ────────────────────────────────────────────────────────────

  async createTenant(dto: CreateTenantDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    if (!slug) throw new BadRequestException('Could not derive a valid slug from the tenant name');

    const existing = await this.prisma.tenant.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('A tenant with this slug already exists');

    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: dto.name.trim(), slug, status: 'ACTIVE' },
      });

      await tx.role.createMany({
        data: DEFAULT_TENANT_ROLES.map((r) => ({ tenantId: tenant.id, name: r.name, scope: r.scope })),
      });

      return tenant;
    });
  }

  async listTenants() {
    return this.prisma.tenant.findMany({
      include: { _count: { select: { stores: true, users: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTenant(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: {
        stores: { orderBy: { name: 'asc' } },
        _count: { select: { users: true, products: true } },
      },
    });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async updateTenant(id: string, dto: UpdateTenantDto) {
    const exists = await this.prisma.tenant.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Tenant not found');

    return this.prisma.tenant.update({
      where: { id },
      data: { name: dto.name?.trim(), status: dto.status },
    });
  }

  async createTenantAdmin(tenantId: string, dto: CreateTenantAdminDto) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    const role = await this.prisma.role.findUnique({
      where: { tenantId_name: { tenantId, name: 'TENANT_ADMIN' } },
    });
    if (!role) throw new BadRequestException('TENANT_ADMIN role missing for this tenant');

    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        tenantId,
        roleId: role.id,
        fullName: dto.fullName.trim(),
        email,
        passwordHash,
        status: 'ACTIVE',
      },
      select: { id: true, fullName: true, email: true, status: true, createdAt: true },
    });
  }

  // ── Stores ─────────────────────────────────────────────────────────────

  async createStore(tenantId: string, dto: CreateStoreDto) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('Tenant not found');

    try {
      return await this.prisma.store.create({
        data: {
          tenantId,
          name: dto.name.trim(),
          code: dto.code.trim().toUpperCase(),
          address: dto.address?.trim() || undefined,
          timezone: dto.timezone?.trim() || undefined,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('A store with this code already exists for this tenant');
      }
      throw e;
    }
  }

  async listStores(tenantId?: string) {
    return this.prisma.store.findMany({
      where: tenantId ? { tenantId } : undefined,
      include: { tenant: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ tenantId: 'asc' }, { name: 'asc' }],
    });
  }

  async updateStore(id: string, dto: UpdateStoreDto) {
    const exists = await this.prisma.store.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Store not found');

    return this.prisma.store.update({
      where: { id },
      data: { name: dto.name?.trim(), address: dto.address?.trim(), status: dto.status },
    });
  }

  // ── Platform dashboard (aggregate ACROSS tenants — only ever reachable
  // by SYSTEM_SUPER_USER-gated routes, never exposed to a tenant caller) ──

  async dashboard() {
    const [totalTenants, activeTenants, totalStores, activeUsers, totalSales] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({ where: { status: 'ACTIVE' } }),
      this.prisma.store.count(),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.sale.aggregate({
        _sum: { totalAmount: true },
        _count: true,
        where: { status: { not: 'REFUNDED' } },
      }),
    ]);

    const tenantsWithCounts = await this.prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        _count: { select: { stores: true, users: true } },
      },
      orderBy: { name: 'asc' },
    });

    return {
      totalTenants,
      activeTenants,
      totalStores,
      activeUsers,
      platformSales: {
        totalOrders: totalSales._count,
        totalAmount: Number(totalSales._sum.totalAmount || 0),
      },
      tenants: tenantsWithCounts.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        status: t.status,
        storeCount: t._count.stores,
        userCount: t._count.users,
      })),
    };
  }
}
