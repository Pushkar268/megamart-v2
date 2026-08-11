import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { StoresService } from './stores.service';

// No @Roles() restriction — every authenticated tenant user (any role) may
// see the list of their own authorized stores; that's exactly what a
// store-selector needs, and StoresService.listMine already scopes it to
// the caller.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stores')
export class StoresController {
  constructor(private readonly stores: StoresService) {}

  @Get('mine')
  listMine(@CurrentUser() user: AuthenticatedUser) {
    return this.stores.listMine(user.storeIds ?? []);
  }
}
