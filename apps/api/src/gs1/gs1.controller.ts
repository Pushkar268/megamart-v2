import { Controller, Get, Param, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { Gs1Service } from './gs1.service';
import { LookupGtinParamDto } from './dto/lookup-gtin.dto';
import { Gs1ProductResponseDto } from './dto/gs1-product-response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const GS1_LOOKUP_ROLES = [
  'SYSTEM_SUPER_USER',
  'TENANT_ADMIN',
  'TENANT_MANAGER',
  'STORE_MANAGER',
  'CASHIER',
  'INVENTORY_USER',
  'REPORTING_USER',
];

@Controller('gs1')
@UseGuards(JwtAuthGuard, RolesGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class Gs1Controller {
  constructor(private readonly gs1Service: Gs1Service) {}

  @Get(':gtin')
  @Roles(...GS1_LOOKUP_ROLES)
  async lookupByGtin(@Param() params: LookupGtinParamDto): Promise<Gs1ProductResponseDto> {
    return this.gs1Service.findByGtin(params.gtin);
  }
}
