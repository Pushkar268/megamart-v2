import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class AuthService {
    private readonly prisma;
    private readonly jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    private normalizeEmail;
    validateUser(email: string, password: string): Promise<({
        platformRole: {
            name: string;
            id: string;
        } | null;
        role: {
            name: string;
            id: string;
            tenantId: string;
            scope: import("@prisma/client").$Enums.RoleScope;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        tenantId: string | null;
        status: import("@prisma/client").$Enums.UserStatus;
        fullName: string;
        email: string;
        passwordHash: string;
        platformRoleId: string | null;
        roleId: string | null;
    }) | null>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            scope: "PLATFORM";
            platformRoleName: string;
            tenantId?: undefined;
            roleId?: undefined;
            roleName?: undefined;
            roleScope?: undefined;
            storeIds?: undefined;
        };
    } | {
        accessToken: string;
        user: {
            id: string;
            email: string;
            fullName: string;
            scope: "TENANT";
            tenantId: string | null;
            roleId: string | null;
            roleName: string | undefined;
            roleScope: import("@prisma/client").$Enums.RoleScope | undefined;
            storeIds: string[];
            platformRoleName?: undefined;
        };
    }>;
    private resolveStoreIds;
}
//# sourceMappingURL=auth.service.d.ts.map