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

  async getInventory(productId: string) {
    const inventory = await this.prisma.inventoryItem.findUnique({
      where: { productId },
    });
    if (!inventory) throw new NotFoundException('Inventory not found');
    return inventory;
  }

  async adjust(dto: AdjustInventoryDto) {
    if (!Number.isInteger(dto.delta) || dto.delta === 0) {
      throw new BadRequestException('Delta must be a non-zero integer');
    }

    const reason = dto.reason.trim();
    if (!reason) throw new BadRequestException('Reason is required');

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: dto.productId } });
      if (!product) throw new NotFoundException('Product not found');

      let inventory = await tx.inventoryItem.findUnique({
        where: { productId: dto.productId },
      });

      if (!inventory) {
        if (dto.delta < 0) {
          throw new BadRequestException('Stock cannot go negative');
        }
        inventory = await tx.inventoryItem.create({
          data: {
            productId: dto.productId,
            quantity: 0,
            reorderLevel: 0,
          },
        });
      }

      // Atomic non-negative guard (SEC / race-safe)
      const updatedCount = await tx.inventoryItem.updateMany({
        where: {
          productId: dto.productId,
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
          delta: dto.delta,
          reason,
          notes: dto.notes?.trim() || undefined,
        },
      });

      const updated = await tx.inventoryItem.findUnique({
        where: { productId: dto.productId },
      });
      if (!updated) throw new NotFoundException('Inventory not found');
      return updated;
    });
  }
}
