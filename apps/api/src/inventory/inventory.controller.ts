import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { Roles } from '../auth/roles.decorator';

@Roles('ADMIN', 'MANAGER')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get(':productId')
  get(@Param('productId') productId: string) {
    return this.inventory.getInventory(productId);
  }

  @Post('adjust')
  adjust(@Body() dto: AdjustInventoryDto) {
    return this.inventory.adjust(dto);
  }
}

