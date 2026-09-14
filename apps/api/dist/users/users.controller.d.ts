import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    listUsers(user: AuthenticatedUser): Promise<{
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
    createUser(user: AuthenticatedUser, dto: CreateUserDto): Promise<{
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
    getMyAccess(user: AuthenticatedUser): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
    getUserAccess(user: AuthenticatedUser, id: string): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
    updateUserAccess(user: AuthenticatedUser, id: string, dto: UpdateUserAccessDto): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
}
//# sourceMappingURL=users.controller.d.ts.map