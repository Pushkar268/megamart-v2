import { Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { KeyVaultService } from '../keyvault/keyvault.service';
import { AuthenticatedUser } from './authenticated-user';
type JwtPayload = {
    sub: string;
    email?: string;
    roleId?: string;
};
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly prisma;
    constructor(prisma: PrismaService, kv: KeyVaultService);
    /**
     * Builds the full tenant/store/role security context from the database on
     * every request — the JWT itself only carries `sub`. This is what makes
     * tenantId/storeId/role trustworthy: they are never read from anything the
     * client sends, only derived here from server-side state (SEC: tenant
     * isolation — see docs/MULTI_TENANT.md).
     */
    validate(payload: JwtPayload): Promise<AuthenticatedUser | null>;
}
export {};
//# sourceMappingURL=jwt.strategy.d.ts.map