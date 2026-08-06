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
import { CreateSaleDto } from './dto/create-sale.dto';
import { RefundSaleDto } from './dto/refund-sale.dto';
import { SalesService } from './sales.service';

type AuthUser = {
  sub?: string;
  userId?: string;
  id?: string;
};

function requestUserId(user: AuthUser | undefined): string | undefined {
  return user?.sub || user?.userId || user?.id;
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Post()
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  create(
    @Req() req: { user?: AuthUser },
    @Body() dto: CreateSaleDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    const userId = requestUserId(req.user);
    if (!userId) throw new UnauthorizedException('Invalid token payload');
    return this.sales.createSale(userId, dto, idempotencyKey);
  }

  @Post(':id/refund')
  @Roles('ADMIN', 'MANAGER')
  refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: RefundSaleDto,
  ) {
    return this.sales.refundSale(id, body.reason, body.notes);
  }

  @Get()
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  list() {
    return this.sales.listSales();
  }

  @Get(':id')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.sales.getSale(id);
  }
}
