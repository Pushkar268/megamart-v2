import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class RefundSaleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  reason!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
