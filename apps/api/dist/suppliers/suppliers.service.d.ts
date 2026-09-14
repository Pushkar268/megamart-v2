import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
export declare class SuppliersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(tenantId: string): Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        address: string | null;
        contactNo: string;
        gstNo: string | null;
    }[]>;
    create(tenantId: string, dto: CreateSupplierDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        address: string | null;
        contactNo: string;
        gstNo: string | null;
    }>;
    update(tenantId: string, id: string, dto: UpdateSupplierDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        address: string | null;
        contactNo: string;
        gstNo: string | null;
    }>;
}
//# sourceMappingURL=suppliers.service.d.ts.map