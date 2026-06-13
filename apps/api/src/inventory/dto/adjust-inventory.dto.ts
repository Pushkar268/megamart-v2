export class AdjustInventoryDto {
  productId!: string;
  delta!: number; // positive for stock-in, negative for stock-out
  reason!: string;
  notes?: string;
}
