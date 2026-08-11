import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ActiveStore } from '../auth/active-store.decorator';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { requireTenantId, resolveActiveStoreId } from '../auth/tenant-scope.util';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { InventoryService } from './inventory.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Post('adjust')
  @Roles('TENANT_ADMIN', 'STORE_MANAGER', 'INVENTORY_USER')
  adjust(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AdjustInventoryDto,
    @ActiveStore() activeStore: string | undefined,
  ) {
    const storeId = resolveActiveStoreId(user, dto.storeId, activeStore);
    return this.inventory.adjust(requireTenantId(user), storeId, dto);
  }

  @Get(':productId')
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER', 'INVENTORY_USER', 'REPORTING_USER')
  get(
    @CurrentUser() user: AuthenticatedUser,
    @Param('productId', ParseUUIDPipe) productId: string,
    @ActiveStore() activeStore: string | undefined,
    @Query('storeId') storeId?: string,
  ) {
    return this.inventory.getInventory(
      requireTenantId(user),
      resolveActiveStoreId(user, storeId, activeStore),
      productId,
    );
  }
}
