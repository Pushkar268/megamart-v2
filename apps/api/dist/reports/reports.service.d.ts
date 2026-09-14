import { PrismaService } from '../prisma/prisma.service';
export declare class ReportsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private parseDayBound;
    private getRange;
    private saleWhere;
    salesSummary(storeIds: string[], start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        totalOrders: number;
        totalItems: number;
        totalSales: number;
        totalTax: number;
        totalDiscount: number;
    }>;
    lowStock(storeIds: string[]): Promise<{
        productId: string;
        storeId: string;
        name: string;
        sku: string;
        quantity: number;
        reorderLevel: number;
    }[]>;
    inventoryValuation(storeIds: string[]): Promise<{
        totalItems: number;
        totalUnits: number;
        totalValue: number;
    }>;
    paymentModeSummary(storeIds: string[], start?: string, end?: string): Promise<{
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
    profitLoss(storeIds: string[], start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        revenue: number;
        cost: number;
        profit: number;
        loss: number;
        net: number;
    }>;
    agingReport(storeIds: string[]): Promise<{
        productId: string;
        storeId: string;
        sku: string;
        name: string;
        quantity: number;
        availableSince: Date;
        agingDays: number;
    }[]>;
}
//# sourceMappingURL=reports.service.d.ts.map