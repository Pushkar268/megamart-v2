declare class CreatePurchaseOrderItemDto {
    productId: string;
    quantity: number;
    unitCost: number;
}
export declare class CreatePurchaseOrderDto {
    storeId?: string;
    supplierName: string;
    supplierMobile?: string;
    supplierEmail?: string;
    notes?: string;
    items: CreatePurchaseOrderItemDto[];
}
export {};
//# sourceMappingURL=create-purchase-order.dto.d.ts.map