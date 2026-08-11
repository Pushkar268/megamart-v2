import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getInventory(tenantId: string, storeId: string, productId: string) {
    // tenantId proves the product belongs to the caller's tenant catalog;
    // storeId is already caller-scoped by the controller (assertStoreInScope).
    const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) throw new NotFoundException('Product not found');

    const inventory = await this.prisma.storeInventory.findUnique({
      where: { productId_storeId: { productId, storeId } },
    });
    if (!inventory) throw new NotFoundException('Inventory not found');
    return inventory;
  }

  async adjust(tenantId: string, storeId: string, dto: AdjustInventoryDto) {
    if (!Number.isInteger(dto.delta) || dto.delta === 0) {
      throw new BadRequestException('Delta must be a non-zero integer');
    }

    const reason = dto.reason.trim();
    if (!reason) throw new BadRequestException('Reason is required');

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findFirst({ where: { id: dto.productId, tenantId } });
      if (!product) throw new NotFoundException('Product not found');

      let inventory = await tx.storeInventory.findUnique({
        where: { productId_storeId: { productId: dto.productId, storeId } },
      });

      if (!inventory) {
        if (dto.delta < 0) {
          throw new BadRequestException('Stock cannot go negative');
        }
        inventory = await tx.storeInventory.create({
          data: {
            productId: dto.productId,
            storeId,
            quantity: 0,
            reorderLevel: 0,
          },
        });
      }

      // Atomic non-negative guard (SEC / race-safe)
      const updatedCount = await tx.storeInventory.updateMany({
        where: {
          productId: dto.productId,
          storeId,
          ...(dto.delta < 0 ? { quantity: { gte: Math.abs(dto.delta) } } : {}),
        },
        data: { quantity: { increment: dto.delta } },
      });

      if (updatedCount.count === 0) {
        throw new BadRequestException('Stock cannot go negative');
      }

      await tx.stockAdjustment.create({
        data: {
          productId: dto.productId,
          storeId,
          delta: dto.delta,
          reason,
          notes: dto.notes?.trim() || undefined,
        },
      });

      const updated = await tx.storeInventory.findUnique({
        where: { productId_storeId: { productId: dto.productId, storeId } },
      });
      if (!updated) throw new NotFoundException('Inventory not found');
      return updated;
    });
  }
}
