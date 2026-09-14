import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
export declare class SalesService {
    private readonly prisma;
    private readonly createKeys;
    constructor(prisma: PrismaService);
    private money;
    private consumeCreateKey;
    private storeCreateKey;
    private generateInvoiceNo;
    createSale(tenantId: string, storeId: string, userId: string, dto: CreateSaleDto, idempotencyKey?: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: Prisma.Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: Prisma.Decimal;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
    refundSale(storeIds: string[], saleId: string, reason: string, notes?: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: Prisma.Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: Prisma.Decimal;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
    listSales(storeIds: string[]): Promise<({
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: Prisma.Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
        createdBy: {
            id: string;
            fullName: string;
            email: string;
        } | null;
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: Prisma.Decimal;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        createdById: string | null;
    })[]>;
    getSale(storeIds: string[], id: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: ({
            product: {
                sku: string;
                name: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
                categoryId: string;
                id: string;
                createdAt: Date;
                tenantId: string;
                status: import("@prisma/client").$Enums.ProductStatus;
            };
        } & {
            taxPercent: Prisma.Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        })[];
        createdBy: {
            id: string;
            fullName: string;
            email: string;
        } | null;
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: Prisma.Decimal;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
}
//# sourceMappingURL=sales.service.d.ts.map