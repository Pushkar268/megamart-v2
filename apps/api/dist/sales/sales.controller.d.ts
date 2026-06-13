import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { RefundSaleDto } from './dto/refund-sale.dto';
export declare class SalesController {
    private readonly sales;
    constructor(sales: SalesService);
    create(dto: CreateSaleDto): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            quantity: number;
            productId: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
    refund(id: string, body: RefundSaleDto): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            quantity: number;
            productId: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
    list(): Promise<({
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            quantity: number;
            productId: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    })[]>;
    get(id: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: import("@prisma/client/runtime/library").Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: ({
            product: {
                name: string;
                id: string;
                sku: string;
                categoryId: string;
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
            };
        } & {
            id: string;
            taxPercent: import("@prisma/client/runtime/library").Decimal;
            quantity: number;
            productId: string;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            saleId: string;
        })[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        taxAmount: import("@prisma/client/runtime/library").Decimal;
        discountAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string | null;
    }>;
}
