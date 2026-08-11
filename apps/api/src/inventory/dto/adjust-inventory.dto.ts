import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class AdjustInventoryDto {
  @IsUUID()
  productId!: string;

  @IsOptional()
  @IsUUID()
  storeId?: string;

  @Type(() => Number)
  @IsInt()
  delta!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  reason!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
