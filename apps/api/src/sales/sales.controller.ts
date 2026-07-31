import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { RefundSaleDto } from './dto/refund-sale.dto';
import { Roles } from '../auth/roles.decorator';

@Roles('ADMIN', 'MANAGER', 'STAFF')
@Controller('sales')
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Post()
  create(@Body() dto: CreateSaleDto) {
    return this.sales.createSale(dto);
  }

  @Post(':id/refund')
  refund(@Param('id') id: string, @Body() body: RefundSaleDto) {
    return this.sales.refundSale(id, body.reason, body.notes);
  }

  @Get()
  list() {
    return this.sales.listSales();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.sales.getSale(id);
  }
}
