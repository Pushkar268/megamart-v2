import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';

@Injectable()
export class SalesService {
  constructor(private readonly prisma: PrismaService) {}

  private async generateInvoiceNo(tx: Prisma.TransactionClient) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const datePart = `${yyyy}${mm}${dd}`;

    const dayStart = new Date(yyyy, now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const nextDayStart = new Date(yyyy, now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);

    const todayCount = await tx.sale.count({
      where: {
        createdAt: {
          gte: dayStart,
          lt: nextDayStart,
        },
      },
    });

    const seq = String(todayCount + 1).padStart(4, '0');
    return `GBS-${datePart}-${seq}`;
  }

  async createSale(dto: CreateSaleDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Sale must have at least one item');
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { inventory: true },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products not found');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    let taxAmount = 0;

    const saleItemsData = dto.items.map((item) => {
      const product = productMap.get(item.productId)!;
      if (!product.inventory) throw new BadRequestException('Inventory missing for product');

      if (product.inventory.quantity < item.quantity) {
        throw new BadRequestException(`Insufficient stock for product ${product.sku}`);
      }

      const unitPrice = Number(product.price);
      const lineSubtotal = unitPrice * item.quantity;
      const lineTax = (lineSubtotal * Number(product.taxPercent)) / 100;

      subtotal += lineSubtotal;
      taxAmount += lineTax;

      return {
        productId: product.id,
        quantity: item.quantity,
        unitPrice,
        taxPercent: Number(product.taxPercent),
        lineTotal: lineSubtotal + lineTax,
      };
    });

    const discountAmount = dto.discountAmount ?? 0;
    const totalAmount = subtotal + taxAmount - discountAmount;

    if (totalAmount < 0) {
      throw new BadRequestException('Total amount cannot be negative');
    }

    if (Number(dto.payment.amount) !== Number(totalAmount)) {
      throw new BadRequestException('Payment amount must equal invoice total');
    }

    return this.prisma.$transaction(async (tx) => {
      const invoiceNo = await this.generateInvoiceNo(tx);

      if (dto.customerMobile) {
        const mobile = String(dto.customerMobile).replace(/\D/g, '');
        if (mobile) {
          const existing = await tx.customer.findUnique({ where: { mobile } });
          if (!existing) {
            await tx.customer.create({
              data: {
                name: dto.customerName?.trim() || 'Walk-in Customer',
                mobile,
              },
            });
          } else if (dto.customerName?.trim() && existing.name !== dto.customerName.trim()) {
            await tx.customer.update({
              where: { id: existing.id },
              data: { name: dto.customerName.trim() },
            });
          }
        }
      }

      const sale = await tx.sale.create({
        data: {
          invoiceNo,
          totalAmount,
          taxAmount,
          discountAmount,
          items: { create: saleItemsData },
          payment: {
            create: {
              method: dto.payment.method,
              amount: dto.payment.amount,
              upiTransactionId: dto.payment.upiTransactionId,
              cardLast4: dto.payment.cardLast4,
            },
          },
        },
        include: { items: true, payment: true },
      });

      for (const item of dto.items) {
        await tx.inventoryItem.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } },
        });
      }

      return sale;
    });
  }

  async refundSale(saleId: string, reason: string, notes?: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
      include: { items: true },
    });

    if (!sale) throw new NotFoundException('Sale not found');

    if (sale.status === 'REFUNDED') {
      throw new BadRequestException('Sale already refunded');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedSale = await tx.sale.update({
        where: { id: saleId },
        data: { status: 'REFUNDED' },
        include: { items: true, payment: true },
      });

      for (const item of sale.items) {
        await tx.inventoryItem.update({
          where: { productId: item.productId },
          data: { quantity: { increment: item.quantity } },
        });

        await tx.stockAdjustment.create({
          data: {
            productId: item.productId,
            delta: item.quantity,
            reason,
            notes,
          },
        });
      }

      return updatedSale;
    });
  }

  async listSales() {
    return this.prisma.sale.findMany({
      include: { payment: true, items: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSale(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: { payment: true, items: { include: { product: true } } },
    });
    if (!sale) throw new NotFoundException('Sale not found');
    return sale;
  }
}

