import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PlatformService } from './platform.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { CreateTenantAdminDto } from './dto/create-tenant-admin.dto';

/**
 * Platform-level administration — reachable only by SYSTEM_SUPER_USER.
 *
 * This is deliberately its own route surface rather than a bypass baked
 * into the tenant-facing controllers (products/sales/etc.): a platform
 * token grants access here, not a shortcut around tenant isolation on the
 * regular API. See docs/MULTI_TENANT.md for the reasoning.
 */
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SYSTEM_SUPER_USER')
@Controller('platform')
export class PlatformController {
  constructor(private readonly platform: PlatformService) {}

  @Get('dashboard')
  dashboard() {
    return this.platform.dashboard();
  }

  @Post('tenants')
  createTenant(@Body() dto: CreateTenantDto) {
    return this.platform.createTenant(dto);
  }

  @Get('tenants')
  listTenants() {
    return this.platform.listTenants();
  }

  @Get('tenants/:id')
  getTenant(@Param('id', ParseUUIDPipe) id: string) {
    return this.platform.getTenant(id);
  }

  @Patch('tenants/:id')
  updateTenant(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTenantDto) {
    return this.platform.updateTenant(id, dto);
  }

  @Post('tenants/:id/admin')
  createTenantAdmin(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateTenantAdminDto) {
    return this.platform.createTenantAdmin(id, dto);
  }

  @Post('tenants/:id/stores')
  createStore(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateStoreDto) {
    return this.platform.createStore(id, dto);
  }

  @Get('stores')
  listStores(@Query('tenantId') tenantId?: string) {
    return this.platform.listStores(tenantId);
  }

  @Patch('stores/:id')
  updateStore(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStoreDto) {
    return this.platform.updateStore(id, dto);
  }
}
