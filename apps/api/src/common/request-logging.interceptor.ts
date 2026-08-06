import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

const SENSITIVE_KEYS = /password|token|authorization|secret|cookie|card|otp|pin/i;

function scrub(value: unknown): unknown {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(scrub);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEYS.test(k) ? '[REDACTED]' : scrub(v);
  }
  return out;
}

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{
      method?: string;
      url?: string;
      body?: unknown;
      user?: { sub?: string; userId?: string; roleName?: string };
    }>();
    const started = Date.now();
    const method = req.method || 'UNKNOWN';
    const url = req.url || '';
    const userId = req.user?.sub || req.user?.userId || 'anonymous';
    const role = req.user?.roleName || '-';

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            JSON.stringify({
              type: 'request',
              method,
              path: url.split('?')[0],
              status: 'ok',
              ms: Date.now() - started,
              userId,
              role,
              // Never log raw body secrets; scrub if present on mutating calls
              body:
                method === 'GET' || method === 'HEAD'
                  ? undefined
                  : scrub(req.body),
            }),
          );
        },
        error: (err: { status?: number; message?: string }) => {
          this.logger.warn(
            JSON.stringify({
              type: 'request',
              method,
              path: url.split('?')[0],
              status: 'error',
              statusCode: err?.status || 500,
              ms: Date.now() - started,
              userId,
              role,
              message: err?.message || 'error',
            }),
          );
        },
      }),
    );
  }
}
