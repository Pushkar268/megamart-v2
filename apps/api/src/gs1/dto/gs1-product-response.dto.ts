import { Gs1Source } from '@prisma/client';

export class Gs1ProductResponseDto {
  id!: string;
  gtin!: string;
  productName!: string;
  brandName!: string | null;
  description!: string | null;
  category!: string | null;
  hsnCode!: string | null;
  companyName!: string | null;
  netContent!: string | null;
  unitOfMeasure!: string | null;
  mrp!: number | null;
  imageUrl!: string | null;
  source!: Gs1Source;
  confidenceScore!: number;
  lastSyncedAt!: Date;
  createdAt!: Date;
}
