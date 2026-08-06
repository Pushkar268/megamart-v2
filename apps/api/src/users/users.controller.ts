import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { UsersService } from './users.service';

type AuthUser = {
  sub?: string;
  userId?: string;
  id?: string;
  email?: string;
  roleName?: string;
  role?: string;
};

function requestUserId(user: AuthUser | undefined): string | undefined {
  return user?.sub || user?.userId || user?.id;
}

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('ADMIN', 'MANAGER')
  listUsers() {
    return this.usersService.listUsers();
  }

  @Post()
  @Roles('ADMIN')
  createUser(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

  @Get('me/access')
  @Roles('ADMIN', 'MANAGER', 'STAFF')
  getMyAccess(@Req() req: { user?: AuthUser }) {
    const userId = requestUserId(req.user);
    const email = req.user?.email;
    const roleName = req.user?.roleName ?? req.user?.role;

    if (!userId && !email) {
      throw new UnauthorizedException('Invalid user identity in token');
    }

    // SEC-011: only return the caller's own access map
    return this.usersService.getUserAccessByIdentity({ userId, email, roleName });
  }

  @Get(':id/access')
  @Roles('ADMIN')
  getUserAccess(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.getUserAccess(id);
  }

  @Put(':id/access')
  @Roles('ADMIN')
  updateUserAccess(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserAccessDto,
  ) {
    return this.usersService.updateUserAccess(id, dto);
  }
}
