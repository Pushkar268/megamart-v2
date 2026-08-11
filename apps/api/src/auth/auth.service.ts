import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

const BCRYPT_ROUNDS = 12;
/** Precomputed bcrypt hash — avoids per-request hash work on unknown emails (SEC-019 + anti-DoS). */
const DUMMY_PASSWORD_HASH =
  '$2b$12$Uo0lLExBOIQOQ8FPZL1hjOvVOTHn7MDo7EQa8L33.n3qcd5sux9L6';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async validateUser(email: string, password: string) {
    const normalized = this.normalizeEmail(email);
    const user = await this.prisma.user.findUnique({
      where: { email: normalized },
      include: { role: true, platformRole: true },
    });

    // Uniform failure path (SEC-019): always compare against a hash
    const hash = user?.passwordHash || DUMMY_PASSWORD_HASH;
    const ok = await bcrypt.compare(password, hash);

    if (!user || user.status !== 'ACTIVE' || !ok) return null;
    return user;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Unable to change password');
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Unable to change password');

    if (currentPassword === newPassword) {
      throw new BadRequestException('New password must be different');
    }

    const same = await bcrypt.compare(newPassword, user.passwordHash);
    if (same) throw new BadRequestException('New password must be different');

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { message: 'Password changed successfully' };
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    // SEC-019: identical message for bad user / bad password / inactive
    if (!user) throw new UnauthorizedException('Invalid credentials');

    // Deliberately minimal payload — tenantId/storeIds/role are never signed
    // into the token. JwtStrategy.validate() re-derives the full security
    // context from the database on every request, so a stale or tampered
    // claim in an old token can never grant access to a moved/removed user.
    const payload = { sub: user.id };
    const token = await this.jwt.signAsync(payload);

    if (user.platformRoleId && user.platformRole) {
      return {
        accessToken: token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          scope: 'PLATFORM' as const,
          platformRoleName: user.platformRole.name,
        },
      };
    }

    const storeIds = user.roleId
      ? await this.resolveStoreIds(user.id, user.tenantId, user.role?.scope)
      : [];

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        scope: 'TENANT' as const,
        tenantId: user.tenantId,
        roleId: user.roleId,
        roleName: user.role?.name,
        roleScope: user.role?.scope,
        storeIds,
      },
    };
  }

  private async resolveStoreIds(
    userId: string,
    tenantId: string | null,
    roleScope: string | undefined,
  ): Promise<string[]> {
    if (roleScope === 'STORE') {
      const assignments = await this.prisma.userStore.findMany({
        where: { userId },
        select: { storeId: true },
      });
      return assignments.map((a) => a.storeId);
    }
    if (!tenantId) return [];
    const stores = await this.prisma.store.findMany({
      where: { tenantId, status: 'ACTIVE' },
      select: { id: true },
    });
    return stores.map((s) => s.id);
  }
}
