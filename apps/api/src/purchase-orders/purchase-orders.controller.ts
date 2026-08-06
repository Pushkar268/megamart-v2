import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
import { PurchaseOrdersService } from './purchase-orders.service';

type AuthUser = {
  sub?: string;
  userId?: string;
  id?: string;
};

function requestUserId(user: AuthUser | undefined): string | undefined {
  return user?.sub || user?.userId || user?.id;
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrders: PurchaseOrdersService) {}

  @Post()
  @Roles('ADMIN', 'MANAGER')
  create(@Req() req: { user?: AuthUser }, @Body() dto: CreatePurchaseOrderDto) {
    const userId = requestUserId(req.user);
    if (!userId) throw new UnauthorizedException('Invalid token payload');
    return this.purchaseOrders.create(userId, dto);
  }

  @Get()
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  list() {
    return this.purchaseOrders.list();
  }

  @Get(':id')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.purchaseOrders.getById(id);
  }

  @Post(':id/receive')
  @Roles('ADMIN', 'MANAGER')
  receive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReceivePurchaseOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.purchaseOrders.receive(id, dto, idempotencyKey);
  }
}
