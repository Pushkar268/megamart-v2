import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { requireTenantId } from '../auth/tenant-scope.util';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersService } from './suppliers.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliers: SuppliersService) {}

  @Get()
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER', 'REPORTING_USER')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.suppliers.list(requireTenantId(user));
  }

  @Post()
  @Roles('TENANT_ADMIN', 'STORE_MANAGER')
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSupplierDto) {
    return this.suppliers.create(requireTenantId(user), dto);
  }

  @Put(':id')
  @Roles('TENANT_ADMIN', 'STORE_MANAGER')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSupplierDto,
  ) {
    return this.suppliers.update(requireTenantId(user), id, dto);
  }
}
