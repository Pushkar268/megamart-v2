import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class LookupGtinParamDto {
  @IsNotEmpty({ message: 'GTIN / Barcode is required' })
  @IsString()
  @Matches(/^\d{8,14}$/, {
    message: 'GTIN must be a numeric barcode containing between 8 and 14 digits (GTIN-8, UPC, EAN-13, GTIN-14)',
  })
  gtin!: string;
}
