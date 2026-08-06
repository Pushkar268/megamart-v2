import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';

/**
 * Simple in-memory login rate limit (SEC-018).
 * Keyed by client IP + normalized email. Suitable for single-instance API.
 */
@Injectable()
export class LoginRateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  private readonly windowMs = Number(process.env.LOGIN_RATE_WINDOW_MS || 15 * 60 * 1000);
  private readonly maxAttempts = Number(process.env.LOGIN_RATE_MAX || 20);

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{
      ip?: string;
      body?: { email?: string };
      headers?: Record<string, string | string[] | undefined>;
    }>();

    const forwarded = req.headers?.['x-forwarded-for'];
    const forwardedIp = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0];
    const ip = (forwardedIp || req.ip || 'unknown').trim();
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const key = `${ip}|${email || '*'}`;
    const now = Date.now();

    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    entry.count += 1;
    if (entry.count > this.maxAttempts) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Too many login attempts. Try again later.',
          retryAfterSec,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
