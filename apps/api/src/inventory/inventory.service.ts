import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
    const inventory = await this.prisma.inventoryItem.findUnique({
      where: { productId: dto.productId },
    });
    if (!inventory) throw new NotFoundException('Inventory not found');

    const newQty = inventory.quantity + dto.delta;
    if (newQty < 0) {
      throw new BadRequestException('Stock cannot go negative');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.inventoryItem.update({
        where: { productId: dto.productId },
        data: { quantity: newQty },
      });

      await tx.stockAdjustment.create({
        data: {
          productId: dto.productId,
          delta: dto.delta,
          reason: dto.reason,
          notes: dto.notes,
        },
      });

      return updated;
    });
  }
}
