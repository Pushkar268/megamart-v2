import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './public.decorator';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginRateLimitGuard } from './login-rate-limit.guard';

function requestUserId(user: { sub?: string; userId?: string; id?: string } | undefined): string {
  return user?.sub || user?.userId || user?.id || '';
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(LoginRateLimitGuard)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  changePassword(
    @Req() req: { user?: { sub?: string; userId?: string; id?: string } },
    @Body() dto: ChangePasswordDto,
  ) {
    const userId = requestUserId(req.user);
    if (!userId) throw new UnauthorizedException('Unauthorized');
    return this.authService.changePassword(userId, dto.currentPassword, dto.newPassword);
  }
}
