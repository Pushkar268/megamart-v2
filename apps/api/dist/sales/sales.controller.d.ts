import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateSaleDto } from './dto/create-sale.dto';
import { RefundSaleDto } from './dto/refund-sale.dto';
import { SalesService } from './sales.service';
export declare class SalesController {
    private readonly sales;
    constructor(sales: SalesService);
    create(user: AuthenticatedUser, dto: CreateSaleDto, activeStore: string | undefined, idempotencyKey?: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
    refund(user: AuthenticatedUser, id: string, body: RefundSaleDto): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        status: import("@prisma/client").$Enums.SaleStatus;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
    list(user: AuthenticatedUser): Promise<({
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: {
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    })[]>;
    get(user: AuthenticatedUser, id: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            method: import("@prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
            saleId: string;
        } | null;
        items: ({
            product: {
                sku: string;
                name: string;
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
                categoryId: string;
                id: string;
                createdAt: Date;
                tenantId: string;
                status: import("@prisma/client").$Enums.ProductStatus;
            };
        } & {
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
}
//# sourceMappingURL=sales.controller.d.ts.map