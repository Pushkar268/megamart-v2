import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'MANAGER', 'STAFF')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('sales-summary')
  salesSummary(@Query('start') start?: string, @Query('end') end?: string) {
    return this.reports.salesSummary(start, end);
  }

  @Get('low-stock')
  lowStock() {
    return this.reports.lowStock();
  }

  @Get('inventory-valuation')
  inventoryValuation() {
    return this.reports.inventoryValuation();
  }

  @Get('payment-mode-summary')
  paymentModeSummary(@Query('start') start?: string, @Query('end') end?: string) {
    return this.reports.paymentModeSummary(start, end);
  }

  @Get('profit-loss')
  profitLoss(@Query('start') start?: string, @Query('end') end?: string) {
    return this.reports.profitLoss(start, end);
  }

  @Get('aging')
  aging() {
    return this.reports.agingReport();
  }
}

