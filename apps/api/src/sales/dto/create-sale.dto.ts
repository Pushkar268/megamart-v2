import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

class CreateSaleItemDto {
  @IsUUID()
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}

class CreateSalePaymentDto {
  @IsEnum(['CASH', 'UPI', 'CARD', 'OTHERS'])
  method!: 'CASH' | 'UPI' | 'CARD' | 'OTHERS';

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount!: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  upiTransactionId?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}$/, { message: 'cardLast4 must be exactly 4 digits' })
  cardLast4?: string;
}

export class CreateSaleDto {
  @IsOptional()
  @IsUUID()
  storeId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleItemDto)
  items!: CreateSaleItemDto[];

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  customerName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  customerMobile?: string;

  @ValidateNested()
  @Type(() => CreateSalePaymentDto)
  payment!: CreateSalePaymentDto;
}
