import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
export declare class SalesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private generateInvoiceNo;
    createSale(dto: CreateSaleDto): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: Prisma.Decimal;
            quantity: number;
            productId: string;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        discountAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
    refundSale(saleId: string, reason: string, notes?: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: Prisma.Decimal;
            quantity: number;
            productId: string;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        discountAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
    listSales(): Promise<({
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: {
            id: string;
            taxPercent: Prisma.Decimal;
            quantity: number;
            productId: string;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        discountAmount: Prisma.Decimal;
        createdById: string | null;
    })[]>;
    getSale(id: string): Promise<{
        payment: {
            id: string;
            createdAt: Date;
            saleId: string;
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: Prisma.Decimal;
            upiTransactionId: string | null;
            cardLast4: string | null;
        };
        items: ({
            product: {
                name: string;
                id: string;
                sku: string;
                categoryId: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
            };
        } & {
            id: string;
            taxPercent: Prisma.Decimal;
            quantity: number;
            productId: string;
            unitPrice: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            saleId: string;
        })[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.SaleStatus;
        createdAt: Date;
        invoiceNo: string;
        totalAmount: Prisma.Decimal;
        taxAmount: Prisma.Decimal;
        discountAmount: Prisma.Decimal;
        createdById: string | null;
    }>;
}
