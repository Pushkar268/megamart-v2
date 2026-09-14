declare class ReceivePurchaseOrderItemDto {
    purchaseOrderItemId: string;
    batchNo: string;
    productionDate?: string;
    expiryDate?: string;
    qtyReceived: number;
    unitCost: number;
    totalCost?: number;
}
export declare class ReceivePurchaseOrderDto {
    items: ReceivePurchaseOrderItemDto[];
}
export {};
//# sourceMappingURL=receive-purchase-order.dto.d.ts.map