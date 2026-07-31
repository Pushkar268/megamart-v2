import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
import { PurchaseOrdersService } from './purchase-orders.service';
export declare class PurchaseOrdersController {
    private readonly purchaseOrders;
    constructor(purchaseOrders: PurchaseOrdersService);
    create(req: any, dto: CreatePurchaseOrderDto): Promise<{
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
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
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
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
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
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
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
                price: import("@prisma/client/runtime/library").Decimal;
                cost: import("@prisma/client/runtime/library").Decimal;
                taxPercent: import("@prisma/client/runtime/library").Decimal;
            };
        } & {
            id: string;
            createdAt: Date;
            productId: string;
            quantity: number;
            receivedQty: number;
            unitCost: import("@prisma/client/runtime/library").Decimal;
            lineTotal: import("@prisma/client/runtime/library").Decimal;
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
        totalAmount: import("@prisma/client/runtime/library").Decimal;
        createdById: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
