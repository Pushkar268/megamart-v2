import {
  Body,
  Controller,
  Get,
  Headers,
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
import { requireTenantId, resolveActiveStoreId } from '../auth/tenant-scope.util';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QuickIntakeDto } from './dto/quick-intake.dto';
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

  /**
   * POS Quick Intake — scan a GTIN barcode to auto-create a product with
   * GS1 metadata pre-fill. Atomic: Product + Barcode + StoreInventory created
   * in a single transaction. Idempotent: returns existing product if already catalogued.
   *
   * Store is resolved from dto.storeId or X-Store-Id header, validated against
   * the caller's JWT-derived storeIds (no client-trusted store selection).
   */
  @Post('quick-intake')
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER')
  quickIntake(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: QuickIntakeDto,
    @Headers('x-store-id') headerStoreId?: string,
  ) {
    const tenantId = requireTenantId(user);
    const storeId = resolveActiveStoreId(user, dto.storeId, headerStoreId);
    return this.productsService.quickIntake(tenantId, storeId, dto);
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
