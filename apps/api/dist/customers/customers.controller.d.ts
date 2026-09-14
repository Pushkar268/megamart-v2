import { AuthenticatedUser } from '../auth/authenticated-user';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
export declare class CustomersController {
    private readonly customers;
    constructor(customers: CustomersService);
    list(user: AuthenticatedUser): import("@prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        mobile: string;
    }[]>;
    create(user: AuthenticatedUser, dto: CreateCustomerDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        mobile: string;
    }>;
    update(user: AuthenticatedUser, id: string, dto: UpdateCustomerDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        mobile: string;
    }>;
}
//# sourceMappingURL=customers.controller.d.ts.map