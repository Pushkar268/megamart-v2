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
      include: { role: true },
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

    const payload = {
      sub: user.id,
      email: user.email,
      roleId: user.roleId,
    };
    const token = await this.jwt.signAsync(payload);

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleId: user.roleId,
        roleName: user.role.name,
      },
    };
  }
}
