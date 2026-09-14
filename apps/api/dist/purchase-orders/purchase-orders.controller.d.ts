import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
import { PurchaseOrdersService } from './purchase-orders.service';
export declare class PurchaseOrdersController {
    private readonly purchaseOrders;
    constructor(purchaseOrders: PurchaseOrdersService);
    create(user: AuthenticatedUser, dto: CreatePurchaseOrderDto, activeStore: string | undefined): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            unitCost: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
    list(user: AuthenticatedUser): Promise<({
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            unitCost: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    })[]>;
    getById(user: AuthenticatedUser, id: string): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            unitCost: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
    receive(user: AuthenticatedUser, id: string, dto: ReceivePurchaseOrderDto, idempotencyKey?: string): Promise<{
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
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
            unitCost: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string;
        supplierName: string;
        supplierMobile: string | null;
        supplierEmail: string | null;
        poNumber: string;
    }>;
}
//# sourceMappingURL=purchase-orders.controller.d.ts.map