import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { KeyVaultService } from '../keyvault/keyvault.service';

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

  async validate(payload: JwtPayload) {
    if (!payload?.sub) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });

    // SEC-009 / SEC-016: reject missing or inactive accounts
    if (!user || user.status !== 'ACTIVE') return null;

    return {
      sub: user.id,
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role.name,
    };
  }
}
