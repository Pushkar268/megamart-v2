import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateBarcodeDto {
  @IsString()
  value!: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
