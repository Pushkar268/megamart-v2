import { PrismaService } from '../prisma/prisma.service';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
export declare class InventoryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInventory(productId: string): Promise<{
        id: string;
        createdAt: Date;
        quantity: number;
        reorderLevel: number;
        updatedAt: Date;
        productId: string;
    }>;
    adjust(dto: AdjustInventoryDto): Promise<{
        id: string;
        createdAt: Date;
        quantity: number;
        reorderLevel: number;
        updatedAt: Date;
        productId: string;
    }>;
}
