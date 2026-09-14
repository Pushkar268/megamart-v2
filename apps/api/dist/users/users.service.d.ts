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
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private toBool;
    private defaultAccessForRole;
    private mapAccess;
    listUsers(tenantId: string): Promise<{
        role: {
            name: string;
            id: string;
            scope: import("@prisma/client").$Enums.RoleScope;
        } | null;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
        fullName: string;
        email: string;
        stores: {
            store: {
                name: string;
                id: string;
                code: string;
            };
        }[];
        moduleAccess: {
            products: boolean;
            inventory: boolean;
            sales: boolean;
            users: boolean;
            purchaseOrders: boolean;
            reports: boolean;
        } | null;
    }[]>;
    createUser(tenantId: string, dto: CreateUserDto): Promise<{
        role: {
            name: string;
            id: string;
            scope: import("@prisma/client").$Enums.RoleScope;
        } | null;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
        fullName: string;
        email: string;
        stores: {
            store: {
                name: string;
                id: string;
                code: string;
            };
        }[];
        moduleAccess: {
            products: boolean;
            inventory: boolean;
            sales: boolean;
            users: boolean;
            purchaseOrders: boolean;
            reports: boolean;
        } | null;
    }>;
    getUserAccess(tenantId: string, userId?: string, roleName?: string, email?: string): Promise<AccessShape>;
    getUserAccessByIdentity(tenantId: string, identity: {
        userId?: string;
        email?: string;
        roleName?: string;
    }): Promise<AccessShape>;
    updateUserAccess(tenantId: string, callerId: string, userId: string, dto: UpdateUserAccessDto): Promise<AccessShape>;
}
export {};
//# sourceMappingURL=users.service.d.ts.map