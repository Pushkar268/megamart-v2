import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersService } from './suppliers.service';
export declare class SuppliersController {
    private readonly suppliers;
    constructor(suppliers: SuppliersService);
    list(): import(".prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        contactNo: string;
        address: string | null;
        gstNo: string | null;
    }[]>;
    create(dto: CreateSupplierDto): import(".prisma/client").Prisma.Prisma__SupplierClient<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        contactNo: string;
        address: string | null;
        gstNo: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, dto: UpdateSupplierDto): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        contactNo: string;
        address: string | null;
        gstNo: string | null;
    }>;
}
