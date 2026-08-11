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
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER')
  listUsers(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.listUsers(requireTenantId(user));
  }

  @Post()
  @Roles('TENANT_ADMIN')
  createUser(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateUserDto) {
    return this.usersService.createUser(requireTenantId(user), dto);
  }

  @Get('me/access')
  @Roles('TENANT_ADMIN', 'TENANT_MANAGER', 'STORE_MANAGER', 'CASHIER', 'INVENTORY_USER', 'REPORTING_USER')
  getMyAccess(@CurrentUser() user: AuthenticatedUser) {
    // SEC-011: only return the caller's own access map
    return this.usersService.getUserAccessByIdentity(requireTenantId(user), {
      userId: user.userId,
      email: user.email,
      roleName: user.roleName,
    });
  }

  @Get(':id/access')
  @Roles('TENANT_ADMIN')
  getUserAccess(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.getUserAccess(requireTenantId(user), id);
  }

  @Put(':id/access')
  @Roles('TENANT_ADMIN')
  updateUserAccess(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserAccessDto,
  ) {
    return this.usersService.updateUserAccess(requireTenantId(user), user.userId, id, dto);
  }
}
