import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RefundSaleDto {
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
