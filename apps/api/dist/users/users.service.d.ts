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
    listUsers(): Promise<({
        role: {
            id: string;
            name: string;
        };
        moduleAccess: {
            id: string;
            createdAt: Date;
            users: boolean;
            userId: string;
            products: boolean;
            inventory: boolean;
            sales: boolean;
            reports: boolean;
            purchaseOrders: boolean;
            updatedAt: Date;
        };
    } & {
        id: string;
        fullName: string;
        email: string;
        passwordHash: string;
        status: import(".prisma/client").$Enums.UserStatus;
        roleId: string;
        createdAt: Date;
    })[]>;
    createUser(dto: CreateUserDto): Promise<{
        role: {
            id: string;
            name: string;
        };
        moduleAccess: {
            id: string;
            createdAt: Date;
            users: boolean;
            userId: string;
            products: boolean;
            inventory: boolean;
            sales: boolean;
            reports: boolean;
            purchaseOrders: boolean;
            updatedAt: Date;
        };
    } & {
        id: string;
        fullName: string;
        email: string;
        passwordHash: string;
        status: import(".prisma/client").$Enums.UserStatus;
        roleId: string;
        createdAt: Date;
    }>;
    getUserAccess(userId?: string, roleName?: string, email?: string): Promise<AccessShape>;
    getUserAccessByIdentity(identity: {
        userId?: string;
        email?: string;
        roleName?: string;
    }): Promise<AccessShape>;
    updateUserAccess(userId: string, dto: UpdateUserAccessDto): Promise<AccessShape>;
}
export {};
