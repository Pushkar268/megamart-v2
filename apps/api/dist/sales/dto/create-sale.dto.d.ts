declare class CreateSaleItemDto {
    productId: string;
    quantity: number;
}
declare class CreateSalePaymentDto {
    method: 'CASH' | 'UPI' | 'CARD' | 'OTHERS';
    amount: number;
    upiTransactionId?: string;
    cardLast4?: string;
}
export declare class CreateSaleDto {
    storeId?: string;
    items: CreateSaleItemDto[];
    discountAmount?: number;
    customerName?: string;
    customerMobile?: string;
    payment: CreateSalePaymentDto;
}
export {};
//# sourceMappingURL=create-sale.dto.d.ts.map