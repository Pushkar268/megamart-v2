declare class CreatePurchaseOrderItemDto {
    productId: string;
    quantity: number;
    unitCost: number;
}
export declare class CreatePurchaseOrderDto {
    supplierName: string;
    supplierMobile?: string;
    supplierEmail?: string;
    notes?: string;
    items: CreatePurchaseOrderItemDto[];
}
export {};
