import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
export declare class PurchaseOrdersService {
    private readonly prisma;
    /** In-memory receive idempotency for single instance (SEC / replay). */
    private readonly receiveKeys;
    constructor(prisma: PrismaService);
    private consumeIdempotencyKey;
    private storeIdempotencyKey;
    private generatePoNumber;
    create(tenantId: string, storeId: string, userId: string, dto: CreatePurchaseOrderDto): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: Prisma.Decimal;
            unitCost: Prisma.Decimal;
            receivedQty: number;
            purchaseOrderId: string;
        })[];
        createdBy: {
            role: {
                name: string;
                id: string;
            } | null;
            id: string;
            status: import("@prisma/client").$Enums.UserStatus;
            fullName: string;
            email: string;
        };
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        notes: string | null;
        totalAmount: Prisma.Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
    list(storeIds: string[]): Promise<({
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: Prisma.Decimal;
            unitCost: Prisma.Decimal;
            receivedQty: number;
            purchaseOrderId: string;
        })[];
        createdBy: {
            role: {
                name: string;
                id: string;
            } | null;
            id: string;
            status: import("@prisma/client").$Enums.UserStatus;
            fullName: string;
            email: string;
        };
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        notes: string | null;
        totalAmount: Prisma.Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    })[]>;
    getById(storeIds: string[], id: string): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: Prisma.Decimal;
            unitCost: Prisma.Decimal;
            receivedQty: number;
            purchaseOrderId: string;
        })[];
        createdBy: {
            role: {
                name: string;
                id: string;
            } | null;
            id: string;
            status: import("@prisma/client").$Enums.UserStatus;
            fullName: string;
            email: string;
        };
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        notes: string | null;
        totalAmount: Prisma.Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
    receive(storeIds: string[], id: string, dto: ReceivePurchaseOrderDto, idempotencyKey?: string): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: Prisma.Decimal;
            unitCost: Prisma.Decimal;
            receivedQty: number;
            purchaseOrderId: string;
        })[];
        createdBy: {
            role: {
                name: string;
                id: string;
            } | null;
            id: string;
            status: import("@prisma/client").$Enums.UserStatus;
            fullName: string;
            email: string;
        };
    } & {
        storeId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        notes: string | null;
        totalAmount: Prisma.Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
}
//# sourceMappingURL=purchase-orders.service.d.ts.map