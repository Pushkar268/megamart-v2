import { ConflictException } from '@nestjs/common';
import { LoginRateLimitGuard } from './login-rate-limit.guard';

function mockLoginContext(email: string, ip = '127.0.0.1') {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        ip,
        body: { email },
        headers: {},
      }),
    }),
  } as any;
}

describe('LoginRateLimitGuard (SEC-018)', () => {
  const prevMax = process.env.LOGIN_RATE_MAX;
  const prevWindow = process.env.LOGIN_RATE_WINDOW_MS;

  beforeEach(() => {
    process.env.LOGIN_RATE_MAX = '3';
    process.env.LOGIN_RATE_WINDOW_MS = '60000';
  });

  afterEach(() => {
    process.env.LOGIN_RATE_MAX = prevMax;
    process.env.LOGIN_RATE_WINDOW_MS = prevWindow;
  });

  it('allows attempts under the limit then blocks', () => {
    const guard = new LoginRateLimitGuard();
    const ctx = mockLoginContext('staff@example.com');

    expect(guard.canActivate(ctx)).toBe(true);
    expect(guard.canActivate(ctx)).toBe(true);
    expect(guard.canActivate(ctx)).toBe(true);
    expect(() => guard.canActivate(ctx)).toThrow(/Too many login attempts/);
  });
});
