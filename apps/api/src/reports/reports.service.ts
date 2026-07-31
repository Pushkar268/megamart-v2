import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private getRange(start?: string, end?: string) {
    if (!start || !end) {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      return { start: startOfDay, end: endOfDay };
    }
    return { start: new Date(start), end: new Date(end) };
  }

  private isRefunded(status: unknown) {
    return String(status || '').toUpperCase() === 'REFUNDED';
  }

  async salesSummary(start?: string, end?: string) {
    const range = this.getRange(start, end);

    const sales = await this.prisma.sale.findMany({
      where: { createdAt: { gte: range.start, lte: range.end } },
      include: { items: true, payment: true },
    });

    const filtered = sales.filter((s) => !this.isRefunded((s as any).status));

    const totalOrders = filtered.length;
    const totalSales = filtered.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0);
    const totalTax = filtered.reduce((sum, s) => sum + Number((s as any).taxAmount || 0), 0);
    const totalDiscount = filtered.reduce((sum, s) => sum + Number((s as any).discountAmount || 0), 0);
    const totalItems = filtered.reduce(
      (sum, s) => sum + s.items.reduce((iSum, i) => iSum + Number(i.quantity || 0), 0),
      0,
    );

    return {
      start: range.start,
      end: range.end,
      totalOrders,
      totalItems,
      totalSales: Number(totalSales.toFixed(2)),
      totalTax: Number(totalTax.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
    };
  }

  async lowStock() {
    const items = await this.prisma.inventoryItem.findMany({
      where: { quantity: { lte: 5 } },
      include: { product: true },
      orderBy: { quantity: 'asc' },
    });

    return items.map((i) => ({
      productId: i.productId,
      name: i.product.name,
      sku: i.product.sku,
      quantity: i.quantity,
      reorderLevel: i.reorderLevel,
    }));
  }

  async inventoryValuation() {
    const items = await this.prisma.inventoryItem.findMany({
      include: { product: true },
    });

    const totalUnits = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
    const totalValue = items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.product.cost || 0), 0);

    return {
      totalItems: items.length,
      totalUnits,
      totalValue: Number(totalValue.toFixed(2)),
    };
  }

  async paymentModeSummary(start?: string, end?: string) {
    const range = this.getRange(start, end);

    const sales = await this.prisma.sale.findMany({
      where: { createdAt: { gte: range.start, lte: range.end } },
      include: { payment: true },
    });

    const filtered = sales.filter((s) => !this.isRefunded((s as any).status));

    let cash = 0;
    let online = 0;
    let others = 0;
    let upi = 0;
    let card = 0;

    for (const s of filtered) {
      const amount = Number(s.totalAmount || 0);
      const method = String((s as any)?.payment?.method || '').toUpperCase();

      if (method === 'CASH') {
        cash += amount;
      } else if (method === 'UPI') {
        upi += amount;
        online += amount;
      } else if (method === 'CARD') {
        card += amount;
        online += amount;
      } else if (method === 'ONLINE') {
        online += amount;
      } else {
        others += amount;
      }
    }

    return {
      totalOrders: filtered.length,
      cash: Number(cash.toFixed(2)),
      online: Number(online.toFixed(2)),
      others: Number(others.toFixed(2)),
      onlineBreakup: {
        upi: Number(upi.toFixed(2)),
        card: Number(card.toFixed(2)),
      },
    };
  }

  async profitLoss(start?: string, end?: string) {
    const range = this.getRange(start, end);

    const sales = await this.prisma.sale.findMany({
      where: { createdAt: { gte: range.start, lte: range.end } },
      include: { items: { include: { product: true } } },
    });

    const filtered = sales.filter((s) => !this.isRefunded((s as any).status));

    let revenue = 0;
    let cost = 0;

    for (const s of filtered) {
      for (const i of s.items) {
        const qty = Number(i.quantity || 0);
        const selling = Number(i.unitPrice || 0);
        const itemCost = Number((i as any).product?.cost || 0);

        revenue += selling * qty;
        cost += itemCost * qty;
      }
    }

    const profit = revenue - cost;

    return {
      revenue: Number(revenue.toFixed(2)),
      cost: Number(cost.toFixed(2)),
      profit: profit >= 0 ? Number(profit.toFixed(2)) : 0,
      loss: profit < 0 ? Number(Math.abs(profit).toFixed(2)) : 0,
      net: Number(profit.toFixed(2)),
    };
  }

  async agingReport() {
    const items = await this.prisma.inventoryItem.findMany({
      where: { quantity: { gt: 0 } },
      include: { product: true },
      orderBy: { createdAt: 'asc' },
    });

    const now = Date.now();

    return items.map((i) => {
      const createdAt = new Date((i as any).createdAt).getTime();
      const agingDays = Math.max(0, Math.floor((now - createdAt) / (1000 * 60 * 60 * 24)));

      return {
        productId: i.productId,
        sku: i.product?.sku || '',
        name: i.product?.name || '',
        quantity: i.quantity,
        availableSince: (i as any).createdAt,
        agingDays,
      };
    });
  }
}

