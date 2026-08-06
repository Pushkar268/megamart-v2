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
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles('ADMIN', 'MANAGER')
  createProduct(@Body() dto: CreateProductDto) {
    return this.productsService.createProduct(dto);
  }

  @Get()
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  listProducts() {
    return this.productsService.listProducts();
  }

  // Must be registered before :id (SEC / routing correctness)
  @Get('barcodes/:value')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  findByBarcode(@Param('value') value: string) {
    return this.productsService.findByBarcode(value);
  }

  @Get(':id')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  getProduct(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.getProduct(id);
  }

  @Put(':id')
  @Roles('ADMIN', 'MANAGER')
  updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(id, dto);
  }

  @Post(':id/barcodes')
  @Roles('ADMIN', 'MANAGER')
  addBarcode(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateBarcodeDto,
  ) {
    return this.productsService.addBarcode(id, dto);
  }
}
