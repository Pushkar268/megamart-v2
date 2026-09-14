import { ProductStatus } from '@prisma/client';

/**
 * Response returned after a successful POS Quick Intake.
 * Contains both the created/existing product and store inventory state.
 */
export class QuickIntakeResponseDto {
  /** Whether a new product was created or an existing one was updated */
  action!: 'CREATED' | 'ALREADY_EXISTS';

  product!: {
    id: string;
    sku: string;
    name: string;
    price: number;
    taxPercent: number;
    status: ProductStatus;
    category: { id: string; name: string };
    barcodes: Array<{ id: string; value: string; type: string; isPrimary: boolean }>;
  };

  storeInventory!: {
    storeId: string;
    quantity: number;
  };

  /** GS1 metadata that was used to pre-fill product details, if any */
  gs1Metadata?: {
    productName: string;
    brandName: string | null;
    imageUrl: string | null;
    source: string;
    confidenceScore: number;
  };
}
