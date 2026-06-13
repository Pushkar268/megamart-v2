import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProduct(dto: CreateProductDto) {
    const exists = await this.prisma.product.findUnique({ where: { sku: dto.sku } });
    if (exists) throw new BadRequestException('SKU already exists');

    return this.prisma.product.create({
      data: {
        sku: dto.sku.trim(),
        name: dto.name.trim(),
        categoryId: dto.categoryId,
        price: dto.price,
        cost: dto.cost,
        taxPercent: dto.taxPercent ?? 0,
        inventory: { create: { quantity: 0, reorderLevel: 0 } },
      },
      include: { barcodes: true, inventory: true },
    });
  }

  async listProducts() {
    return this.prisma.product.findMany({
      include: { barcodes: true, inventory: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProduct(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { barcodes: true, inventory: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async updateProduct(id: string, dto: UpdateProductDto) {
    const exists = await this.prisma.product.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Product not found');

    return this.prisma.product.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        price: dto.price,
        cost: dto.cost,
        taxPercent: dto.taxPercent,
      },
      include: { barcodes: true, inventory: true },
    });
  }

  async addBarcode(productId: string, dto: CreateBarcodeDto) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    const value = dto.value.trim();

    const existing = await this.prisma.barcode.findUnique({ where: { value } });
    if (existing) throw new BadRequestException('Barcode already exists');

    if (dto.isPrimary) {
      await this.prisma.barcode.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.barcode.create({
      data: {
        productId,
        value,
        type: dto.type || 'EAN-13',
        isPrimary: !!dto.isPrimary,
      },
    });
  }

  async findByBarcode(value: string) {
    const barcode = await this.prisma.barcode.findUnique({
      where: { value },
      include: { product: { include: { barcodes: true, inventory: true } } },
    });

    if (!barcode) throw new NotFoundException('Barcode not found');
    return barcode.product;
  }
}

