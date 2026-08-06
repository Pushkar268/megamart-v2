import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';

type AccessShape = {
  products: boolean;
  inventory: boolean;
  sales: boolean;
  users: boolean;
  reports: boolean;
  purchaseOrders: boolean;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // Supports both old boolean payload and new string payload: NONE/READ/FULL
  private toBool(value: any, fallback: boolean): boolean {
    if (value === null || value === undefined) return fallback;
    if (typeof value === 'boolean') return value;

    const raw = String(value).toUpperCase().trim();
    if (raw === 'NONE') return false;
    if (raw === 'READ') return true;
    if (raw === 'FULL') return true;

    return fallback;
  }

  private defaultAccessForRole(roleName?: string): AccessShape {
    const role = (roleName || '').toUpperCase();

    if (role === 'ADMIN') {
      return {
        products: true,
        inventory: true,
        sales: true,
        users: true,
        reports: true,
        purchaseOrders: true,
      };
    }

    if (role === 'MANAGER') {
      return {
        products: true,
        inventory: true,
        sales: true,
        users: false,
        reports: true,
        purchaseOrders: true,
      };
    }

    return {
      products: false,
      inventory: false,
      sales: true,
      users: false,
      reports: false,
      purchaseOrders: false,
    };
  }

  private mapAccess(access: any, roleName?: string): AccessShape {
    const base = this.defaultAccessForRole(roleName);

    return {
      products: this.toBool(access?.products, base.products),
      inventory: this.toBool(access?.inventory, base.inventory),
      sales: this.toBool(access?.sales, base.sales),
      users: this.toBool(access?.users, base.users),
      reports: this.toBool(access?.reports, base.reports),
      purchaseOrders: this.toBool(access?.purchaseOrders, base.purchaseOrders),
    };
  }

  async listUsers() {
    // SEC-030: never expose passwordHash
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        moduleAccess: {
          select: {
            products: true,
            inventory: true,
            sales: true,
            users: true,
            reports: true,
            purchaseOrders: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createUser(dto: CreateUserDto) {
    const role = await this.prisma.role.findUnique({
      where: { name: dto.roleName.toUpperCase() },
    });
    if (!role) throw new BadRequestException('Invalid role');

    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existing) throw new BadRequestException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const base = this.defaultAccessForRole(role.name);

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        passwordHash,
        roleId: role.id,
        moduleAccess: {
          create: {
            products: base.products,
            inventory: base.inventory,
            sales: base.sales,
            users: base.users,
            reports: base.reports,
            purchaseOrders: base.purchaseOrders,
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
        moduleAccess: {
          select: {
            products: true,
            inventory: true,
            sales: true,
            users: true,
            reports: true,
            purchaseOrders: true,
          },
        },
      },
    });

    return user;
  }

  async getUserAccess(userId?: string, roleName?: string, email?: string) {
    if (!userId && !email) throw new BadRequestException('User identity missing');

    const where = userId ? { id: userId } : { email: (email || '').toLowerCase() };

    const user = await this.prisma.user.findUnique({
      where,
      include: { role: true, moduleAccess: true },
    });

    if (!user) throw new NotFoundException('User not found');

    return this.mapAccess(user.moduleAccess, roleName || user.role?.name);
  }

  async getUserAccessByIdentity(identity: { userId?: string; email?: string; roleName?: string }) {
    return this.getUserAccess(identity.userId, identity.roleName, identity.email);
  }

  async updateUserAccess(userId: string, dto: UpdateUserAccessDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) throw new NotFoundException('User not found');

    const base = this.defaultAccessForRole(user.role?.name);
    const req = dto as any;

    const data = {
      products: this.toBool(req.products, base.products),
      inventory: this.toBool(req.inventory, base.inventory),
      sales: this.toBool(req.sales, base.sales),
      users: this.toBool(req.users, base.users),
      reports: this.toBool(req.reports, base.reports),
      purchaseOrders: this.toBool(req.purchaseOrders, base.purchaseOrders),
    };

    const access = await this.prisma.userModuleAccess.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    return this.mapAccess(access, user.role?.name);
  }
}

