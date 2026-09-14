import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Min,
} from 'class-validator';

/**
 * POS Quick Intake DTO — cashier scans a barcode and confirms price/tax.
 *
 * Security: storeId is validated server-side against the caller's JWT-derived
 * storeIds (assertStoreInScope). It is NOT blindly trusted from the request.
 */
export class QuickIntakeDto {
  /**
   * Scanned barcode (GTIN-8 / UPC-12 / EAN-13 / GTIN-14).
   * Must be 8–14 numeric digits.
   */
  @IsNotEmpty({ message: 'GTIN / barcode is required' })
  @IsString()
  @Matches(/^\d{8,14}$/, {
    message: 'gtin must be a numeric barcode between 8 and 14 digits',
  })
  gtin!: string;

  /**
   * Store where this product will be stocked.
   * Validated server-side against caller's JWT storeIds.
   */
  @IsUUID()
  storeId!: string;

  /**
   * Retail selling price for this store — required.
   * Cashier sets this during the 2-second confirmation step.
   */
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'price must be a valid decimal number' })
  @Min(0, { message: 'price cannot be negative' })
  price!: number;

  /**
   * Cost / purchase price. Defaults to 0 if not supplied.
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  cost?: number;

  /**
   * GST/tax percentage. Defaults to 0.
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  taxPercent?: number;

  /**
   * Initial quantity to place in StoreInventory. Defaults to 0.
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  initialQty?: number;

  /**
   * Optional override for product name (cashier may correct auto-populated value).
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nameOverride?: string;

  /**
   * Optional category UUID. Falls back to tenant's "General" category.
   */
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
