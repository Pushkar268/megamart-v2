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
import { CreateSaleDto } from './dto/create-sale.dto';
import { RefundSaleDto } from './dto/refund-sale.dto';
import { SalesService } from './sales.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Post()
  @Roles('TENANT_ADMIN', 'STORE_MANAGER', 'CASHIER')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSaleDto,
    @ActiveStore() activeStore: string | undefined,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const storeId = resolveActiveStoreId(user, dto.storeId, activeStore);
    return this.sales.createSale(requireTenantId(user), storeId, user.userId, dto, idempotencyKey);
  }

  @Post(':id/refund')
  @Roles('TENANT_ADMIN', 'STORE_MANAGER')
  refund(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: RefundSaleDto,
  ) {
    return this.sales.refundSale(user.storeIds ?? [], id, body.reason, body.notes);
  }

  @Get()
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER', 'REPORTING_USER')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.sales.listSales(user.storeIds ?? []);
  }

  @Get(':id')
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER', 'REPORTING_USER')
  get(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.sales.getSale(user.storeIds ?? [], id);
  }
}
