import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Gs1Service } from '../gs1/gs1.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QuickIntakeDto } from './dto/quick-intake.dto';
import { QuickIntakeResponseDto } from './dto/quick-intake-response.dto';
export declare class ProductsService {
    private readonly prisma;
    private readonly gs1Service;
    private readonly logger;
    constructor(prisma: PrismaService, gs1Service: Gs1Service);
    private resolveCategoryId;
    createProduct(tenantId: string, dto: CreateProductDto): Promise<{
        category: {
            name: string;
            id: string;
            tenantId: string;
        };
        storeInventory: {
            storeId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            reorderLevel: number;
        }[];
        barcodes: {
            value: string;
            type: string;
            isPrimary: boolean;
            id: string;
            createdAt: Date;
            tenantId: string;
            status: import("@prisma/client").$Enums.BarcodeStatus;
            productId: string;
        }[];
    } & {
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
    }>;
    listProducts(tenantId: string): Promise<({
        category: {
            name: string;
            id: string;
            tenantId: string;
        };
        storeInventory: {
            storeId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            reorderLevel: number;
        }[];
        barcodes: {
            value: string;
            type: string;
            isPrimary: boolean;
            id: string;
            createdAt: Date;
            tenantId: string;
            status: import("@prisma/client").$Enums.BarcodeStatus;
            productId: string;
        }[];
    } & {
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
    })[]>;
    getProduct(tenantId: string, id: string): Promise<{
        category: {
            name: string;
            id: string;
            tenantId: string;
        };
        storeInventory: {
            storeId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            reorderLevel: number;
        }[];
        barcodes: {
            value: string;
            type: string;
            isPrimary: boolean;
            id: string;
            createdAt: Date;
            tenantId: string;
            status: import("@prisma/client").$Enums.BarcodeStatus;
            productId: string;
        }[];
    } & {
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
    }>;
    updateProduct(tenantId: string, id: string, dto: UpdateProductDto): Promise<{
        category: {
            name: string;
            id: string;
            tenantId: string;
        };
        storeInventory: {
            storeId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            reorderLevel: number;
        }[];
        barcodes: {
            value: string;
            type: string;
            isPrimary: boolean;
            id: string;
            createdAt: Date;
            tenantId: string;
            status: import("@prisma/client").$Enums.BarcodeStatus;
            productId: string;
        }[];
    } & {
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
    }>;
    addBarcode(tenantId: string, productId: string, dto: CreateBarcodeDto): Promise<{
        value: string;
        type: string;
        isPrimary: boolean;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.BarcodeStatus;
        productId: string;
    }>;
    findByBarcode(tenantId: string, value: string): Promise<{
        category: {
            name: string;
            id: string;
            tenantId: string;
        };
        storeInventory: {
            storeId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            quantity: number;
            reorderLevel: number;
        }[];
        barcodes: {
            value: string;
            type: string;
            isPrimary: boolean;
            id: string;
            createdAt: Date;
            tenantId: string;
            status: import("@prisma/client").$Enums.BarcodeStatus;
            productId: string;
        }[];
    } & {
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
    }>;
    /**
     * POS Quick Intake — scans a GTIN, auto-populates product details from the
     * global GS1 master, and atomically creates Product + Barcode + StoreInventory
     * in a single transaction. Idempotent: if the barcode already exists for this
     * tenant the existing product is returned (action = ALREADY_EXISTS).
     *
     * Security: storeId is validated externally via assertStoreInScope before
     * this method is called (enforced in the controller).
     */
    quickIntake(tenantId: string, storeId: string, dto: QuickIntakeDto): Promise<QuickIntakeResponseDto>;
}
//# sourceMappingURL=products.service.d.ts.map