export declare class CreateProductBarcodeInput {
    value: string;
    type?: string;
    isPrimary?: boolean;
}
export declare class CreateProductDto {
    sku: string;
    name: string;
    price: number;
    cost: number;
    taxPercent?: number;
    categoryId?: string;
    barcodes?: CreateProductBarcodeInput[];
}
//# sourceMappingURL=create-product.dto.d.ts.map