import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class ReceivePurchaseOrderItemDto {
  @IsString()
  purchaseOrderItemId: string;

  @IsString()
  batchNo: string;

  @IsOptional()
  @IsDateString()
  productionDate?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  qtyReceived: number;

  @Type(() => Number)
  @Min(0)
  unitCost: number;

  @Type(() => Number)
  @Min(0)
  totalCost: number;
}

export class ReceivePurchaseOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceivePurchaseOrderItemDto)
  items: ReceivePurchaseOrderItemDto[];
}

