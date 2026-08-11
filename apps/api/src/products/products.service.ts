import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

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
}
