import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
export declare class PurchaseOrdersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private generatePoNumber;
    create(userId: string, dto: CreatePurchaseOrderDto): Promise<{
        createdBy: {
            id: string;
            status: import(".prisma/client").$Enums.UserStatus;
            createdAt: Date;
            fullName: string;
            email: string;
            passwordHash: string;
            roleId: string;
        };
        items: ({
            product: {
                name: string;
                id: string;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
                sku: string;
                categoryId: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            purchaseOrderId: string;
        })[];
    } & {
        id: string;
        poNumber: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        notes: string | null;
        status: string;
        totalAmount: Prisma.Decimal;
        createdById: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    list(): Promise<({
        createdBy: {
            id: string;
            status: import(".prisma/client").$Enums.UserStatus;
            createdAt: Date;
            fullName: string;
            email: string;
            passwordHash: string;
            roleId: string;
        };
        items: ({
            product: {
                name: string;
                id: string;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
                sku: string;
                categoryId: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            purchaseOrderId: string;
        })[];
    } & {
        id: string;
        poNumber: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        notes: string | null;
        status: string;
        totalAmount: Prisma.Decimal;
        createdById: string;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getById(id: string): Promise<{
        createdBy: {
            id: string;
            status: import(".prisma/client").$Enums.UserStatus;
            createdAt: Date;
            fullName: string;
            email: string;
            passwordHash: string;
            roleId: string;
        };
        items: ({
            product: {
                name: string;
                id: string;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
                sku: string;
                categoryId: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            purchaseOrderId: string;
        })[];
    } & {
        id: string;
        poNumber: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        notes: string | null;
        status: string;
        totalAmount: Prisma.Decimal;
        createdById: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    receive(id: string, dto: ReceivePurchaseOrderDto): Promise<{
        createdBy: {
            id: string;
            status: import(".prisma/client").$Enums.UserStatus;
            createdAt: Date;
            fullName: string;
            email: string;
            passwordHash: string;
            roleId: string;
        };
        items: ({
            product: {
                name: string;
                id: string;
                status: import(".prisma/client").$Enums.ProductStatus;
                createdAt: Date;
                sku: string;
                categoryId: string;
                price: Prisma.Decimal;
                cost: Prisma.Decimal;
                taxPercent: Prisma.Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: Prisma.Decimal;
            lineTotal: Prisma.Decimal;
            purchaseOrderId: string;
        })[];
    } & {
        id: string;
        poNumber: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        notes: string | null;
        status: string;
        totalAmount: Prisma.Decimal;
        createdById: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
