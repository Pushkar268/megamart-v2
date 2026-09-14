import { AuthenticatedUser } from '../auth/authenticated-user';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { InventoryService } from './inventory.service';
export declare class InventoryController {
    private readonly inventory;
    constructor(inventory: InventoryService);
    adjust(user: AuthenticatedUser, dto: AdjustInventoryDto, activeStore: string | undefined): Promise<{
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        productId: string;
        quantity: number;
        reorderLevel: number;
    }>;
    get(user: AuthenticatedUser, productId: string, activeStore: string | undefined, storeId?: string): Promise<{
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        productId: string;
        quantity: number;
        reorderLevel: number;
    }>;
}
//# sourceMappingURL=inventory.controller.d.ts.map