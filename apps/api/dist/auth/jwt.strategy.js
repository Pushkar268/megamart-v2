"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const prisma_service_1 = require("../prisma/prisma.service");
const keyvault_service_1 = require("../keyvault/keyvault.service");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    prisma;
    constructor(prisma, kv) {
        // secretOrKeyProvider lets us supply the key asynchronously so we can
        // fetch it from Key Vault on each verify call (supports rotation without
        // a restart — the KeyVaultService cache ensures this is fast in practice).
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKeyProvider: async (_request, _rawJwtToken, done) => {
                try {
                    const secret = await kv.getSecret('jwt-secret');
                    done(null, secret);
                }
                catch (err) {
                    done(err);
                }
            },
        });
        this.prisma = prisma;
    }
    /**
     * Builds the full tenant/store/role security context from the database on
     * every request — the JWT itself only carries `sub`. This is what makes
     * tenantId/storeId/role trustworthy: they are never read from anything the
     * client sends, only derived here from server-side state (SEC: tenant
     * isolation — see docs/MULTI_TENANT.md).
     */
    async validate(payload) {
        if (!payload?.sub)
            return null;
        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            include: {
                platformRole: true,
                role: true,
            },
        });
        // SEC-009 / SEC-016: reject missing or inactive accounts
        if (!user || user.status !== 'ACTIVE')
            return null;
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
        let storeIds = [];
        if (user.role.scope === 'STORE') {
            const assignments = await this.prisma.userStore.findMany({
                where: { userId: user.id },
                select: { storeId: true },
            });
            storeIds = assignments.map((a) => a.storeId);
        }
        else {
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
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        keyvault_service_1.KeyVaultService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map