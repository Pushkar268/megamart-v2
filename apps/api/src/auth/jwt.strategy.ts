import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { KeyVaultService } from '../keyvault/keyvault.service';
import { AuthenticatedUser } from './authenticated-user';

type JwtPayload = {
  sub: string;
  email?: string;
  roleId?: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    kv: KeyVaultService,
  ) {
    // secretOrKeyProvider lets us supply the key asynchronously so we can
    // fetch it from Key Vault on each verify call (supports rotation without
    // a restart — the KeyVaultService cache ensures this is fast in practice).
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKeyProvider: async (
        _request: unknown,
        _rawJwtToken: unknown,
        done: (err: Error | null, secret?: string) => void,
      ) => {
        try {
          const secret = await kv.getSecret('jwt-secret');
          done(null, secret);
        } catch (err) {
          done(err as Error);
        }
      },
    });
  }

  /**
   * Builds the full tenant/store/role security context from the database on
   * every request — the JWT itself only carries `sub`. This is what makes
   * tenantId/storeId/role trustworthy: they are never read from anything the
   * client sends, only derived here from server-side state (SEC: tenant
   * isolation — see docs/MULTI_TENANT.md).
   */
  async validate(payload: JwtPayload): Promise<AuthenticatedUser | null> {
    if (!payload?.sub) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        platformRole: true,
        role: true,
      },
    });

    // SEC-009 / SEC-016: reject missing or inactive accounts
    if (!user || user.status !== 'ACTIVE') return null;

    if (user.platformRoleId && user.platformRole) {
      return {
        sub: user.id,
        userId: user.id,
        email: user.email,
        scope: 'PLATFORM',
        platformRoleName: user.platformRole.name,
      };
    }

    if (!user.tenantId || !user.roleId || !user.role) {
      // Data integrity guard: every non-platform user must have a tenant +
      // role. The DB CHECK constraint should make this unreachable, but
      // fail closed rather than return a half-formed context.
      return null;
    }

    let storeIds: string[] = [];
    if (user.role.scope === 'STORE') {
      const assignments = await this.prisma.userStore.findMany({
        where: { userId: user.id },
        select: { storeId: true },
      });
      storeIds = assignments.map((a) => a.storeId);
    } else {
      const tenantStores = await this.prisma.store.findMany({
        where: { tenantId: user.tenantId, status: 'ACTIVE' },
        select: { id: true },
      });
      storeIds = tenantStores.map((s) => s.id);
    }

    return {
      sub: user.id,
      userId: user.id,
      email: user.email,
      scope: 'TENANT',
      tenantId: user.tenantId,
      roleId: user.roleId,
      roleName: user.role.name,
      roleScope: user.role.scope,
      storeIds,
    };
  }
}
