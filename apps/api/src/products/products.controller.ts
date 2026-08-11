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
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

const READ_ROLES = [
  'TENANT_ADMIN',
  'TENANT_MANAGER',
  'STORE_MANAGER',
  'CASHIER',
  'INVENTORY_USER',
  'REPORTING_USER',
];

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles('TENANT_ADMIN')
  createProduct(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateProductDto) {
    return this.productsService.createProduct(requireTenantId(user), dto);
  }

  @Get()
  @Roles(...READ_ROLES)
  listProducts(@CurrentUser() user: AuthenticatedUser) {
    return this.productsService.listProducts(requireTenantId(user));
  }

  // Must be registered before :id (SEC / routing correctness)
  @Get('barcodes/:value')
  @Roles(...READ_ROLES)
  findByBarcode(@CurrentUser() user: AuthenticatedUser, @Param('value') value: string) {
    return this.productsService.findByBarcode(requireTenantId(user), value);
  }

  @Get(':id')
  @Roles(...READ_ROLES)
  getProduct(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.getProduct(requireTenantId(user), id);
  }

  @Put(':id')
  @Roles('TENANT_ADMIN')
  updateProduct(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(requireTenantId(user), id, dto);
  }

  @Post(':id/barcodes')
  @Roles('TENANT_ADMIN')
  addBarcode(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateBarcodeDto,
  ) {
    return this.productsService.addBarcode(requireTenantId(user), id, dto);
  }
}
