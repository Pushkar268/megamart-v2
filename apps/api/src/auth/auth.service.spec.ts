import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService login (SEC-019)', () => {
  const prisma = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  const jwt = {
    signAsync: jest.fn().mockResolvedValue('test-token'),
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(prisma as any, jwt as any);
  });

  it('rejects unknown email with generic credentials error', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login('nobody@example.com', 'Password1')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(service.login('nobody@example.com', 'Password1')).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('rejects inactive users with generic credentials error', async () => {
    const passwordHash = await bcrypt.hash('Password1', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'admin@example.com',
      status: 'INACTIVE',
      passwordHash,
      roleId: 'r1',
      role: { name: 'ADMIN' },
      fullName: 'Admin',
    });
    await expect(service.login('admin@example.com', 'Password1')).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('returns access token for valid active user', async () => {
    const passwordHash = await bcrypt.hash('Password1', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'admin@example.com',
      status: 'ACTIVE',
      passwordHash,
      roleId: 'r1',
      role: { name: 'ADMIN' },
      fullName: 'Admin',
    });

    const result = await service.login('Admin@Example.com', 'Password1');
    expect(result.accessToken).toBe('test-token');
    expect(result.user.email).toBe('admin@example.com');
    // Deliberately minimal payload: tenantId/role/storeIds are never signed
    // into the token — JwtStrategy re-derives them from the DB on every
    // request, so a stale claim in an old token can never grant access.
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 'u1' });
  });
});
