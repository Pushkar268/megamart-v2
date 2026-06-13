import { InventoryService } from './inventory.service';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
export declare class InventoryController {
    private readonly inventory;
    constructor(inventory: InventoryService);
    get(productId: string): Promise<{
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
