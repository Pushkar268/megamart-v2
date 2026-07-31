import { Body, Controller, Get, Param, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceivePurchaseOrderDto } from './dto/receive-purchase-order.dto';
import { PurchaseOrdersService } from './purchase-orders.service';

@UseGuards(JwtAuthGuard)
@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly purchaseOrders: PurchaseOrdersService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreatePurchaseOrderDto) {
    const userId = req?.user?.sub || req?.user?.id || req?.user?.userId;
    if (!userId) throw new UnauthorizedException('Invalid token payload');
    return this.purchaseOrders.create(userId, dto);
  }

  @Get()
  list() {
    return this.purchaseOrders.list();
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.purchaseOrders.getById(id);
  }

  @Post(':id/receive')
  receive(@Param('id') id: string, @Body() dto: ReceivePurchaseOrderDto) {
    return this.purchaseOrders.receive(id, dto);
  }
}

