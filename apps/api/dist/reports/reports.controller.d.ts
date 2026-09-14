import { AuthenticatedUser } from '../auth/authenticated-user';
import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reports;
    constructor(reports: ReportsService);
    salesSummary(user: AuthenticatedUser, start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        totalOrders: number;
        totalItems: number;
        totalSales: number;
        totalTax: number;
        totalDiscount: number;
    }>;
    lowStock(user: AuthenticatedUser): Promise<{
        productId: string;
        storeId: string;
        name: string;
        sku: string;
        quantity: number;
        reorderLevel: number;
    }[]>;
    inventoryValuation(user: AuthenticatedUser): Promise<{
        totalItems: number;
        totalUnits: number;
        totalValue: number;
    }>;
    paymentModeSummary(user: AuthenticatedUser, start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        totalOrders: number;
        cash: number;
        online: number;
        others: number;
        onlineBreakup: {
            upi: number;
            card: number;
        };
    }>;
    profitLoss(user: AuthenticatedUser, start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        revenue: number;
        cost: number;
        profit: number;
        loss: number;
        net: number;
    }>;
    aging(user: AuthenticatedUser): Promise<{
        productId: string;
        storeId: string;
        sku: string;
        name: string;
        quantity: number;
        availableSince: Date;
        agingDays: number;
    }[]>;
}
//# sourceMappingURL=reports.controller.d.ts.map