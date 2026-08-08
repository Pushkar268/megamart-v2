import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../prisma/prisma.module';
import { KeyVaultService } from '../keyvault/keyvault.service';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { LoginRateLimitGuard } from './login-rate-limit.guard';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    // Use registerAsync so we can await the Key Vault secret before the module
    // is marked as ready. On App Service, DefaultAzureCredential resolves via
    // Managed Identity. Locally, falls back to JWT_SECRET env var.
    JwtModule.registerAsync({
      inject: [KeyVaultService],
      useFactory: async (kv: KeyVaultService) => ({
        secret: await kv.getSecret('jwt-secret'),
        signOptions: {
          expiresIn: (process.env.JWT_EXPIRES_IN || '8h') as `${number}${'s' | 'm' | 'h' | 'd'}`,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LoginRateLimitGuard],
  exports: [AuthService],
})
export class AuthModule {}
