import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersService } from './suppliers.service';
export declare class SuppliersController {
    private readonly suppliers;
    constructor(suppliers: SuppliersService);
    list(user: AuthenticatedUser): import("@prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        address: string | null;
        contactNo: string;
        gstNo: string | null;
    }[]>;
    create(user: AuthenticatedUser, dto: CreateSupplierDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        address: string | null;
        contactNo: string;
        gstNo: string | null;
    }>;
    update(user: AuthenticatedUser, id: string, dto: UpdateSupplierDto): Promise<{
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
//# sourceMappingURL=suppliers.controller.d.ts.map