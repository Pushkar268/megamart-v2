import { PrismaService } from '../prisma/prisma.service';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
export declare class InventoryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInventory(tenantId: string, storeId: string, productId: string): Promise<{
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        productId: string;
        quantity: number;
        reorderLevel: number;
    }>;
    adjust(tenantId: string, storeId: string, dto: AdjustInventoryDto): Promise<{
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        productId: string;
        quantity: number;
        reorderLevel: number;
    }>;
}
//# sourceMappingURL=inventory.service.d.ts.map