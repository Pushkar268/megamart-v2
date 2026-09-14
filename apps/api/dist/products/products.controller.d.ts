import { AuthenticatedUser } from '../auth/authenticated-user';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QuickIntakeDto } from './dto/quick-intake.dto';
import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    createProduct(user: AuthenticatedUser, dto: CreateProductDto): Promise<{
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
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        categoryId: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ProductStatus;
    }>;
    /**
     * POS Quick Intake — scan a GTIN barcode to auto-create a product with
     * GS1 metadata pre-fill. Atomic: Product + Barcode + StoreInventory created
     * in a single transaction. Idempotent: returns existing product if already catalogued.
     *
     * Store is resolved from dto.storeId or X-Store-Id header, validated against
     * the caller's JWT-derived storeIds (no client-trusted store selection).
     */
    quickIntake(user: AuthenticatedUser, dto: QuickIntakeDto, headerStoreId?: string): Promise<import("./dto/quick-intake-response.dto").QuickIntakeResponseDto>;
    listProducts(user: AuthenticatedUser): Promise<({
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
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        categoryId: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ProductStatus;
    })[]>;
    findByBarcode(user: AuthenticatedUser, value: string): Promise<{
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
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        categoryId: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ProductStatus;
    }>;
    getProduct(user: AuthenticatedUser, id: string): Promise<{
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
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        categoryId: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ProductStatus;
    }>;
    updateProduct(user: AuthenticatedUser, id: string, dto: UpdateProductDto): Promise<{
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
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        categoryId: string;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.ProductStatus;
    }>;
    addBarcode(user: AuthenticatedUser, id: string, dto: CreateBarcodeDto): Promise<{
        value: string;
        type: string;
        isPrimary: boolean;
        id: string;
        createdAt: Date;
        tenantId: string;
        status: import("@prisma/client").$Enums.BarcodeStatus;
        productId: string;
    }>;
}
//# sourceMappingURL=products.controller.d.ts.map