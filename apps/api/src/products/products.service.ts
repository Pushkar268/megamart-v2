import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Gs1Service } from '../gs1/gs1.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QuickIntakeDto } from './dto/quick-intake.dto';
import { QuickIntakeResponseDto } from './dto/quick-intake-response.dto';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gs1Service: Gs1Service,
  ) {}

  private async resolveCategoryId(tenantId: string, categoryId?: string): Promise<string> {
    if (categoryId) {
      const existing = await this.prisma.category.findFirst({ where: { id: categoryId, tenantId } });
      if (!existing) throw new BadRequestException('Invalid categoryId');
      return existing.id;
    }

    const general = await this.prisma.category.findUnique({
      where: { tenantId_name: { tenantId, name: 'General' } },
    });
    if (general) return general.id;

    const created = await this.prisma.category.create({ data: { tenantId, name: 'General' } });
    return created.id;
  }

  async createProduct(tenantId: string, dto: CreateProductDto) {
    const sku = dto.sku.trim().toUpperCase();
    if (!sku) throw new BadRequestException('SKU is required');

    const exists = await this.prisma.product.findUnique({ where: { tenantId_sku: { tenantId, sku } } });
    if (exists) throw new ConflictException('SKU already exists');

    const categoryId = await this.resolveCategoryId(tenantId, dto.categoryId);
    const barcodes = dto.barcodes || [];

    for (const b of barcodes) {
      const value = b.value.trim();
      if (!value) throw new BadRequestException('Barcode value is required');
      const taken = await this.prisma.barcode.findUnique({ where: { tenantId_value: { tenantId, value } } });
      if (taken) throw new ConflictException(`Barcode already exists: ${value}`);
    }

    try {
      return await this.prisma.product.create({
        data: {
          tenantId,
          sku,
          name: dto.name.trim(),
          categoryId,
          price: dto.price,
          cost: dto.cost,
          taxPercent: dto.taxPercent ?? 0,
          barcodes:
            barcodes.length > 0
              ? {
                  create: barcodes.map((b, index) => ({
                    tenantId,
                    value: b.value.trim(),
                    type: b.type || 'EAN-13',
                    isPrimary: b.isPrimary ?? index === 0,
                  })),
                }
              : undefined,
        },
        include: { barcodes: true, storeInventory: true, category: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('SKU or barcode already exists');
      }
      throw e;
    }
  }

  async listProducts(tenantId: string) {
    return this.prisma.product.findMany({
      where: { tenantId },
      include: { barcodes: true, storeInventory: true, category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProduct(tenantId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
      include: { barcodes: true, storeInventory: true, category: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async updateProduct(tenantId: string, id: string, dto: UpdateProductDto) {
    const exists = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!exists) throw new NotFoundException('Product not found');

    return this.prisma.product.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        price: dto.price,
        cost: dto.cost,
        taxPercent: dto.taxPercent,
      },
      include: { barcodes: true, storeInventory: true, category: true },
    });
  }

  async addBarcode(tenantId: string, productId: string, dto: CreateBarcodeDto) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) throw new NotFoundException('Product not found');

    const value = dto.value.trim();
    if (!value) throw new BadRequestException('Barcode value is required');

    const existing = await this.prisma.barcode.findUnique({ where: { tenantId_value: { tenantId, value } } });
    if (existing) throw new ConflictException('Barcode already exists');

    if (dto.isPrimary) {
      await this.prisma.barcode.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    try {
      return await this.prisma.barcode.create({
        data: {
          tenantId,
          productId,
          value,
          type: dto.type || 'EAN-13',
          isPrimary: !!dto.isPrimary,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Barcode already exists');
      }
      throw e;
    }
  }

  async findByBarcode(tenantId: string, value: string) {
    const barcode = await this.prisma.barcode.findUnique({
      where: { tenantId_value: { tenantId, value: value.trim() } },
      include: { product: { include: { barcodes: true, storeInventory: true, category: true } } },
    });

    if (!barcode || barcode.status !== 'ACTIVE') {
      throw new NotFoundException('Barcode not found');
    }
    return barcode.product;
  }

  /**
   * POS Quick Intake — scans a GTIN, auto-populates product details from the
   * global GS1 master, and atomically creates Product + Barcode + StoreInventory
   * in a single transaction. Idempotent: if the barcode already exists for this
   * tenant the existing product is returned (action = ALREADY_EXISTS).
   *
   * Security: storeId is validated externally via assertStoreInScope before
   * this method is called (enforced in the controller).
   */
  async quickIntake(
    tenantId: string,
    storeId: string,
    dto: QuickIntakeDto,
  ): Promise<QuickIntakeResponseDto> {
    const gtin = dto.gtin.trim();

    // ── 1. Idempotency: barcode already catalogued for this tenant ────────
    const existing = await this.prisma.barcode.findUnique({
      where: { tenantId_value: { tenantId, value: gtin } },
      include: {
        product: {
          include: {
            barcodes: true,
            storeInventory: { where: { storeId } },
            category: true,
          },
        },
      },
    });

    if (existing && existing.status === 'ACTIVE') {
      const inv = existing.product.storeInventory[0];
      return {
        action: 'ALREADY_EXISTS',
        product: {
          id: existing.product.id,
          sku: existing.product.sku,
          name: existing.product.name,
          price: Number(existing.product.price),
          taxPercent: Number(existing.product.taxPercent),
          status: existing.product.status,
          category: existing.product.category,
          barcodes: existing.product.barcodes.map((b) => ({
            id: b.id,
            value: b.value,
            type: b.type,
            isPrimary: b.isPrimary,
          })),
        },
        storeInventory: {
          storeId,
          quantity: inv?.quantity ?? 0,
        },
      };
    }

    // ── 2. Fetch GS1 metadata (local cache → Open Food Facts fallback) ────
    let gs1Meta: { productName: string; brandName: string | null; imageUrl: string | null; source: string; confidenceScore: number } | undefined;
    try {
      const gs1 = await this.gs1Service.findByGtin(gtin);
      gs1Meta = {
        productName: gs1.productName,
        brandName: gs1.brandName,
        imageUrl: gs1.imageUrl,
        source: gs1.source,
        confidenceScore: gs1.confidenceScore,
      };
    } catch {
      this.logger.warn(`No GS1 metadata for GTIN ${gtin} — continuing with minimal product data`);
    }

    // ── 3. Resolve product name (override > GS1 > GTIN fallback) ─────────
    const productName = dto.nameOverride?.trim() || gs1Meta?.productName || `Product ${gtin}`;

    // ── 4. Resolve category ───────────────────────────────────────────────
    const categoryId = await this.resolveCategoryId(tenantId, dto.categoryId);

    // ── 5. Generate unique SKU from GTIN ──────────────────────────────────
    const sku = `GTIN-${gtin}`;
    const skuExists = await this.prisma.product.findUnique({ where: { tenantId_sku: { tenantId, sku } } });
    if (skuExists) {
      // Edge case: same GTIN previously added with different barcode record — merge barcode
      throw new ConflictException(
        `Product with SKU ${sku} already exists. Use PATCH /products/:id/barcodes to add this barcode.`,
      );
    }

    // ── 6. Atomic transaction: Product + Barcode + StoreInventory ─────────
    const result = await this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          tenantId,
          sku,
          name: productName,
          categoryId,
          price: dto.price,
          cost: dto.cost ?? 0,
          taxPercent: dto.taxPercent ?? 0,
          barcodes: {
            create: {
              tenantId,
              value: gtin,
              type: 'EAN-13',
              isPrimary: true,
            },
          },
        },
        include: { barcodes: true, category: true },
      });

      const inventory = await tx.storeInventory.create({
        data: {
          storeId,
          productId: product.id,
          quantity: dto.initialQty ?? 0,
          reorderLevel: 0,
        },
      });

      return { product, inventory };
    });

    return {
      action: 'CREATED',
      product: {
        id: result.product.id,
        sku: result.product.sku,
        name: result.product.name,
        price: Number(result.product.price),
        taxPercent: Number(result.product.taxPercent),
        status: result.product.status,
        category: result.product.category,
        barcodes: result.product.barcodes.map((b) => ({
          id: b.id,
          value: b.value,
          type: b.type,
          isPrimary: b.isPrimary,
        })),
      },
      storeInventory: {
        storeId,
        quantity: result.inventory.quantity,
      },
      gs1Metadata: gs1Meta,
    };
  }
}

