import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    // TENANT-scope users are checked against roleName (TENANT_ADMIN, CASHIER, ...);
    // PLATFORM-scope users are checked against platformRoleName (SYSTEM_SUPER_USER).
    // A user only ever has one of the two set (see AuthenticatedUser / the
    // platform-vs-tenant CHECK constraint), so exactly one comparison applies.
    const effectiveRole = user?.roleName ?? user?.platformRoleName;
    if (!effectiveRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    if (!requiredRoles.includes(effectiveRole)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
