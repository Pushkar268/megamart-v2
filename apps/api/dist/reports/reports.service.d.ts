import { PrismaService } from '../prisma/prisma.service';
export declare class ReportsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private getRange;
    private isRefunded;
    salesSummary(start?: string, end?: string): Promise<{
        start: Date;
        end: Date;
        totalOrders: number;
        totalItems: number;
        totalSales: number;
        totalTax: number;
        totalDiscount: number;
    }>;
    lowStock(): Promise<{
        productId: string;
        name: string;
        sku: string;
        quantity: number;
        reorderLevel: number;
    }[]>;
    inventoryValuation(): Promise<{
        totalItems: number;
        totalUnits: number;
        totalValue: number;
    }>;
    paymentModeSummary(start?: string, end?: string): Promise<{
        totalOrders: number;
        cash: number;
        online: number;
        others: number;
        onlineBreakup: {
            upi: number;
            card: number;
        };
    }>;
    profitLoss(start?: string, end?: string): Promise<{
        revenue: number;
        cost: number;
        profit: number;
        loss: number;
        net: number;
    }>;
    agingReport(): Promise<{
        productId: string;
        sku: string;
        name: string;
        quantity: number;
        availableSince: any;
        agingDays: number;
    }[]>;
}
