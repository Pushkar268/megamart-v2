import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { ReportsService } from './reports.service';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'REPORTING_USER')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('sales-summary')
  salesSummary(
    @CurrentUser() user: AuthenticatedUser,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.reports.salesSummary(user.storeIds ?? [], start, end);
  }

  @Get('low-stock')
  lowStock(@CurrentUser() user: AuthenticatedUser) {
    return this.reports.lowStock(user.storeIds ?? []);
  }

  @Get('inventory-valuation')
  inventoryValuation(@CurrentUser() user: AuthenticatedUser) {
    return this.reports.inventoryValuation(user.storeIds ?? []);
  }

  @Get('payment-mode-summary')
  paymentModeSummary(
    @CurrentUser() user: AuthenticatedUser,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.reports.paymentModeSummary(user.storeIds ?? [], start, end);
  }

  @Get('profit-loss')
  profitLoss(
    @CurrentUser() user: AuthenticatedUser,
    @Query('start') start?: string,
    @Query('end') end?: string,
  ) {
    return this.reports.profitLoss(user.storeIds ?? [], start, end);
  }

  @Get('aging')
  aging(@CurrentUser() user: AuthenticatedUser) {
    return this.reports.agingReport(user.storeIds ?? []);
  }
}
