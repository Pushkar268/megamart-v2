import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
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
    getMyAccess(req: any): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
    getUserAccess(id: string): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
    updateUserAccess(id: string, dto: UpdateUserAccessDto): Promise<{
        products: boolean;
        inventory: boolean;
        sales: boolean;
        users: boolean;
        reports: boolean;
        purchaseOrders: boolean;
    }>;
}
