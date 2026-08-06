import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';

@Injectable()
export class SalesService {
  private readonly createKeys = new Map<string, { at: number; saleId: string; payload: unknown }>();

  constructor(private readonly prisma: PrismaService) {}

  private money(n: number): number {
    return Number(Number(n).toFixed(2));
  }

  private consumeCreateKey(key: string | undefined) {
    if (!key) return;
    const normalized = key.trim().slice(0, 128);
    if (!normalized) return;
    const existing = this.createKeys.get(normalized);
    if (existing && Date.now() - existing.at < 24 * 60 * 60 * 1000) {
      throw new ConflictException('Duplicate sale request (idempotency key)');
    }
  }

  private storeCreateKey(key: string | undefined, saleId: string) {
    if (!key) return;
    const normalized = key.trim().slice(0, 128);
    if (!normalized) return;
    this.createKeys.set(normalized, { at: Date.now(), saleId, payload: null });
    if (this.createKeys.size > 5000) {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      for (const [k, v] of this.createKeys) {
        if (v.at < cutoff) this.createKeys.delete(k);
      }
    }
  }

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

  async createSale(userId: string, dto: CreateSaleDto, idempotencyKey?: string) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Sale must have at least one item');
    }

    this.consumeCreateKey(idempotencyKey);

    // Merge duplicate product lines (SEC: server-side totals)
    const qtyByProduct = new Map<string, number>();
    for (const item of dto.items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new BadRequestException('Invalid item quantity');
      }
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + qty);
    }

    const productIds = [...qtyByProduct.keys()];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, status: 'ACTIVE' },
      include: { inventory: true },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products not found');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    let taxAmount = 0;

    const saleItemsData = productIds.map((productId) => {
      const product = productMap.get(productId)!;
      const quantity = qtyByProduct.get(productId)!;
      if (!product.inventory) throw new BadRequestException(`Inventory missing for ${product.sku}`);

      if (product.inventory.quantity < quantity) {
        throw new BadRequestException(`Insufficient stock for product ${product.sku}`);
      }

      const unitPrice = Number(product.price);
      const lineSubtotal = unitPrice * quantity;
      const lineTax = (lineSubtotal * Number(product.taxPercent)) / 100;

      subtotal += lineSubtotal;
      taxAmount += lineTax;

      return {
        productId: product.id,
        quantity,
        unitPrice,
        taxPercent: Number(product.taxPercent),
        lineTotal: this.money(lineSubtotal + lineTax),
      };
    });

    const discountAmount = this.money(dto.discountAmount ?? 0);
    const totalAmount = this.money(subtotal + taxAmount - discountAmount);

    if (totalAmount < 0) {
      throw new BadRequestException('Total amount cannot be negative');
    }

    if (this.money(dto.payment.amount) !== totalAmount) {
      throw new BadRequestException('Payment amount must equal invoice total');
    }

    const sale = await this.prisma.$transaction(async (tx) => {
      const invoiceNo = await this.generateInvoiceNo(tx);

      if (dto.customerMobile) {
        const mobile = String(dto.customerMobile).replace(/\D/g, '');
        if (mobile.length >= 8) {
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

      for (const item of saleItemsData) {
        const updated = await tx.inventoryItem.updateMany({
          where: {
            productId: item.productId,
            quantity: { gte: item.quantity },
          },
          data: { quantity: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          const product = productMap.get(item.productId);
          throw new BadRequestException(
            `Insufficient stock for product ${product?.sku || item.productId}`,
          );
        }

        await tx.stockAdjustment.create({
          data: {
            productId: item.productId,
            delta: -item.quantity,
            reason: 'SALE',
            notes: invoiceNo,
          },
        });
      }

      return tx.sale.create({
        data: {
          invoiceNo,
          totalAmount,
          taxAmount: this.money(taxAmount),
          discountAmount,
          createdById: userId,
          items: { create: saleItemsData },
          payment: {
            create: {
              method: dto.payment.method,
              amount: totalAmount,
              upiTransactionId: dto.payment.upiTransactionId?.trim() || undefined,
              cardLast4: dto.payment.cardLast4?.trim() || undefined,
            },
          },
        },
        include: { items: true, payment: true },
      });
    });

    this.storeCreateKey(idempotencyKey, sale.id);
    return sale;
  }

  async refundSale(saleId: string, reason: string, notes?: string) {
    const trimmedReason = reason.trim();
    if (!trimmedReason) throw new BadRequestException('Reason is required');

    return this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id: saleId },
        include: { items: true },
      });

      if (!sale) throw new NotFoundException('Sale not found');
      if (sale.status === 'REFUNDED') {
        throw new ConflictException('Sale already refunded');
      }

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
            reason: trimmedReason,
            notes: notes?.trim() || `Refund ${sale.invoiceNo}`,
          },
        });
      }

      return updatedSale;
    });
  }

  async listSales() {
    return this.prisma.sale.findMany({
      include: {
        payment: true,
        items: true,
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSale(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        payment: true,
        items: { include: { product: true } },
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });
    if (!sale) throw new NotFoundException('Sale not found');
    return sale;
  }
}
