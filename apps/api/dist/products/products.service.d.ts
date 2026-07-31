import { PrismaService } from '../prisma/prisma.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createProduct(dto: CreateProductDto): Promise<{
        barcodes: {
            id: string;
            status: import(".prisma/client").$Enums.BarcodeStatus;
            createdAt: Date;
            productId: string;
            value: string;
            type: string;
            isPrimary: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            quantity: number;
            reorderLevel: number;
            updatedAt: Date;
            productId: string;
        };
    } & {
        name: string;
        id: string;
        sku: string;
        categoryId: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        status: import(".prisma/client").$Enums.ProductStatus;
        createdAt: Date;
    }>;
    listProducts(): Promise<({
        barcodes: {
            id: string;
            status: import(".prisma/client").$Enums.BarcodeStatus;
            createdAt: Date;
            productId: string;
            value: string;
            type: string;
            isPrimary: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            quantity: number;
            reorderLevel: number;
            updatedAt: Date;
            productId: string;
        };
    } & {
        name: string;
        id: string;
        sku: string;
        categoryId: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        status: import(".prisma/client").$Enums.ProductStatus;
        createdAt: Date;
    })[]>;
    getProduct(id: string): Promise<{
        barcodes: {
            id: string;
            status: import(".prisma/client").$Enums.BarcodeStatus;
            createdAt: Date;
            productId: string;
            value: string;
            type: string;
            isPrimary: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            quantity: number;
            reorderLevel: number;
            updatedAt: Date;
            productId: string;
        };
    } & {
        name: string;
        id: string;
        sku: string;
        categoryId: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        status: import(".prisma/client").$Enums.ProductStatus;
        createdAt: Date;
    }>;
    updateProduct(id: string, dto: UpdateProductDto): Promise<{
        barcodes: {
            id: string;
            status: import(".prisma/client").$Enums.BarcodeStatus;
            createdAt: Date;
            productId: string;
            value: string;
            type: string;
            isPrimary: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            quantity: number;
            reorderLevel: number;
            updatedAt: Date;
            productId: string;
        };
    } & {
        name: string;
        id: string;
        sku: string;
        categoryId: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        status: import(".prisma/client").$Enums.ProductStatus;
        createdAt: Date;
    }>;
    addBarcode(productId: string, dto: CreateBarcodeDto): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.BarcodeStatus;
        createdAt: Date;
        productId: string;
        value: string;
        type: string;
        isPrimary: boolean;
    }>;
    findByBarcode(value: string): Promise<{
        barcodes: {
            id: string;
            status: import(".prisma/client").$Enums.BarcodeStatus;
            createdAt: Date;
            productId: string;
            value: string;
            type: string;
            isPrimary: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            quantity: number;
            reorderLevel: number;
            updatedAt: Date;
            productId: string;
        };
    } & {
        name: string;
        id: string;
        sku: string;
        categoryId: string;
        price: import("@prisma/client/runtime/library").Decimal;
        cost: import("@prisma/client/runtime/library").Decimal;
        taxPercent: import("@prisma/client/runtime/library").Decimal;
        status: import(".prisma/client").$Enums.ProductStatus;
        createdAt: Date;
    }>;
}
