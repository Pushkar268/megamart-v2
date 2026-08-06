import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class AdjustInventoryDto {
  @IsUUID()
  productId!: string;

  @Type(() => Number)
  @IsInt()
  delta!: number;

  @IsString()
  @IsNotEmpty()
  reason!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
