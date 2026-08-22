import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ActiveStore } from '../auth/active-store.decorator';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { requireTenantId, resolveActiveStoreId } from '../auth/tenant-scope.util';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
import { PurchaseOrdersService } from './purchase-orders.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrders: PurchaseOrdersService) {}

  @Post()
  @Roles('TENANT_ADMIN', 'STORE_MANAGER')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePurchaseOrderDto,
    @ActiveStore() activeStore: string | undefined,
  ) {
    const storeId = resolveActiveStoreId(user, dto.storeId, activeStore);
    return this.purchaseOrders.create(requireTenantId(user), storeId, user.userId, dto);
  }

  @Get()
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'INVENTORY_USER', 'REPORTING_USER')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.purchaseOrders.list(user.storeIds ?? []);
  }

  @Get(':id')
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'INVENTORY_USER', 'REPORTING_USER')
  getById(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrders.getById(user.storeIds ?? [], id);
  }

  @Post(':id/receive')
  @Roles('TENANT_ADMIN', 'STORE_MANAGER', 'INVENTORY_USER')
  receive(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReceivePurchaseOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.purchaseOrders.receive(user.storeIds ?? [], id, dto, idempotencyKey);
  }
}
