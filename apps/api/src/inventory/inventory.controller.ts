import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { InventoryService } from './inventory.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Post('adjust')
  @Roles('ADMIN', 'MANAGER')
  adjust(@Body() dto: AdjustInventoryDto) {
    return this.inventory.adjust(dto);
  }

  @Get(':productId')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  get(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.inventory.getInventory(productId);
  }
}
