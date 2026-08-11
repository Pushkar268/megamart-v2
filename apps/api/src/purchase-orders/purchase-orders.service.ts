import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PurchaseOrder } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';

const poInclude = {
  items: { include: { product: true } },
  createdBy: {
    select: {
      id: true,
      fullName: true,
      email: true,
      status: true,
      role: { select: { id: true, name: true } },
    },
  },
} as const;

@Injectable()
export class PurchaseOrdersService {
  /** In-memory receive idempotency for single instance (SEC / replay). */
  private readonly receiveKeys = new Map<string, { at: number; poId: string }>();

  constructor(private readonly prisma: PrismaService) {}

  private consumeIdempotencyKey(key: string | undefined, poId: string) {
    if (!key) return;
    const normalized = key.trim().slice(0, 128);
    if (!normalized) return;

    const existing = this.receiveKeys.get(normalized);
    if (existing && existing.poId === poId && Date.now() - existing.at < 24 * 60 * 60 * 1000) {
      throw new ConflictException('Duplicate receive request (idempotency key)');
    }
  }

  private storeIdempotencyKey(key: string | undefined, poId: string) {
    if (!key) return;
    const normalized = key.trim().slice(0, 128);
    if (!normalized) return;
    this.receiveKeys.set(normalized, { at: Date.now(), poId });

    if (this.receiveKeys.size > 5000) {
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      for (const [k, v] of this.receiveKeys) {
        if (v.at < cutoff) this.receiveKeys.delete(k);
      }
    }
  }

  private async generatePoNumber(tx: Prisma.TransactionClient, storeId: string) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const datePart = `${yyyy}${mm}${dd}`;

    const start = new Date(yyyy, now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(yyyy, now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);

    const count = await tx.purchaseOrder.count({
      where: { storeId, createdAt: { gte: start, lt: end } },
    });

    return `PO-${datePart}-${String(count + 1).padStart(4, '0')}`;
  }

  async create(tenantId: string, storeId: string, userId: string, dto: CreatePurchaseOrderDto) {
    if (!dto.items?.length) throw new BadRequestException('At least one item is required');
    if (!dto.supplierName?.trim()) throw new BadRequestException('Supplier name is required');

    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, tenantId },
    });

    if (products.length !== productIds.length) {
      throw new NotFoundException('One or more products not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const poNumber = await this.generatePoNumber(tx, storeId);

      const items = dto.items.map((i) => {
        const quantity = Number(i.quantity);
        const unitCost = Number(i.unitCost);
        const lineTotal = quantity * unitCost;

        return {
          productId: i.productId,
          quantity,
          receivedQty: 0,
          unitCost,
          lineTotal,
        };
      });

      const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);

      return tx.purchaseOrder.create({
        data: {
          storeId,
          poNumber,
          supplierName: dto.supplierName.trim(),
          supplierMobile: dto.supplierMobile?.trim() || undefined,
          supplierEmail: dto.supplierEmail?.trim() || undefined,
          notes: dto.notes?.trim() || undefined,
          status: 'SENT',
          totalAmount,
          createdById: userId,
          items: { create: items },
        },
        include: poInclude,
      });
    });
  }

  async list(storeIds: string[]) {
    return this.prisma.purchaseOrder.findMany({
      where: { storeId: { in: storeIds } },
      include: poInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(storeIds: string[], id: string) {
    const po = await this.prisma.purchaseOrder.findFirst({
      where: { id, storeId: { in: storeIds } },
      include: poInclude,
    });

    if (!po) throw new NotFoundException('Purchase order not found');
    return po;
  }

  async receive(storeIds: string[], id: string, dto: ReceivePurchaseOrderDto, idempotencyKey?: string) {
    if (!dto.items?.length) throw new BadRequestException('At least one receive row is required');

    this.consumeIdempotencyKey(idempotencyKey, id);

    const result = await this.prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findFirst({
        where: { id, storeId: { in: storeIds } },
        include: { items: true },
      });

      if (!po) throw new NotFoundException('Purchase order not found');
      if (po.status === 'RECEIVED') {
        throw new ConflictException('Purchase order already fully received');
      }
      if (po.status === 'CANCELLED') {
        throw new BadRequestException('Cannot receive a cancelled purchase order');
      }

      for (const incoming of dto.items) {
        const poItem = await tx.purchaseOrderItem.findUnique({
          where: { id: incoming.purchaseOrderItemId },
        });
        if (!poItem || poItem.purchaseOrderId !== po.id) {
          throw new BadRequestException(`Invalid item: ${incoming.purchaseOrderItemId}`);
        }

        const qtyReceived = Number(incoming.qtyReceived);
        const pending = Number(poItem.quantity || 0) - Number(poItem.receivedQty || 0);

        if (qtyReceived <= 0) throw new BadRequestException('qtyReceived must be greater than 0');
        if (qtyReceived > pending) {
          throw new BadRequestException(`Received qty exceeds pending qty for item ${poItem.id}`);
        }

        const unitCost = Number(incoming.unitCost);
        if (unitCost < 0) throw new BadRequestException('Cost values cannot be negative');

        const batchNo = String(incoming.batchNo || '').trim();
        if (!batchNo) throw new BadRequestException('Batch no is required');

        const totalCost = Number((qtyReceived * unitCost).toFixed(2));

        await tx.purchaseOrderItem.update({
          where: { id: poItem.id },
          data: {
            receivedQty: { increment: qtyReceived },
            unitCost,
            lineTotal: Number(poItem.quantity || 0) * unitCost,
          },
        });

        await tx.inventoryBatch.create({
          data: {
            storeId: po.storeId,
            productId: poItem.productId,
            purchaseOrderId: po.id,
            purchaseOrderItemId: poItem.id,
            batchNo,
            productionDate: incoming.productionDate ? new Date(incoming.productionDate) : undefined,
            expiryDate: incoming.expiryDate ? new Date(incoming.expiryDate) : undefined,
            qtyReceived,
            qtyOnHand: qtyReceived,
            unitCost,
            totalCost,
          },
        });

        const existingInv = await tx.storeInventory.findUnique({
          where: { productId_storeId: { productId: poItem.productId, storeId: po.storeId } },
        });

        if (existingInv) {
          await tx.storeInventory.update({
            where: { productId_storeId: { productId: poItem.productId, storeId: po.storeId } },
            data: { quantity: { increment: qtyReceived } },
          });
        } else {
          await tx.storeInventory.create({
            data: {
              productId: poItem.productId,
              storeId: po.storeId,
              quantity: qtyReceived,
              reorderLevel: 0,
            },
          });
        }

        await tx.stockAdjustment.create({
          data: {
            productId: poItem.productId,
            storeId: po.storeId,
            delta: qtyReceived,
            reason: 'PURCHASE_RECEIPT',
            notes: `PO ${po.poNumber} | Batch ${batchNo}`,
          },
        });
      }

      const latest = await tx.purchaseOrder.findUnique({
        where: { id: po.id },
        include: { items: true },
      });

      if (!latest) throw new NotFoundException('Purchase order not found');

      const totalOrdered = latest.items.reduce((s, i) => s + Number(i.quantity || 0), 0);
      const totalReceived = latest.items.reduce((s, i) => s + Number(i.receivedQty || 0), 0);

      const status: PurchaseOrder['status'] =
        totalReceived === 0
          ? 'SENT'
          : totalReceived < totalOrdered
            ? 'PARTIALLY_RECEIVED'
            : 'RECEIVED';

      return tx.purchaseOrder.update({
        where: { id: po.id },
        data: { status },
        include: poInclude,
      });
    });

    this.storeIdempotencyKey(idempotencyKey, id);
    return result;
  }
}
