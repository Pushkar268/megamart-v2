import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AddBarcodeDto {
  @IsString()
  @IsNotEmpty()
  value!: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
