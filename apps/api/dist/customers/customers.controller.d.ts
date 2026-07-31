import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
export declare class CustomersController {
    private readonly customers;
    constructor(customers: CustomersService);
    list(): import(".prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        mobile: string;
    }[]>;
    create(dto: CreateCustomerDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        mobile: string;
    }>;
    update(id: string, dto: UpdateCustomerDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        mobile: string;
    }>;
}
