/**
 * The server-derived security context attached to every authenticated
 * request as `request.user`. Built exclusively from the database inside
 * JwtStrategy.validate() (see jwt.strategy.ts) — never from anything the
 * client sends beyond the bearer token itself. Controllers/services must
 * read tenant/store/role from this object, not from request params/body.
 */
export type AuthScope = 'PLATFORM' | 'TENANT';

export interface AuthenticatedUser {
  sub: string;
  userId: string;
  email: string;
  scope: AuthScope;

  // PLATFORM scope only
  platformRoleName?: string;

  // TENANT scope only
  tenantId?: string;
  roleId?: string;
  roleName?: string;
  roleScope?: 'TENANT' | 'STORE';
  /** All stores this user may act on. TENANT-scope roles: every store in the tenant. STORE-scope roles: their explicit UserStore assignments. */
  storeIds?: string[];
}

export function isPlatformUser(user: AuthenticatedUser): boolean {
  return user.scope === 'PLATFORM';
}

export function isTenantAdmin(user: AuthenticatedUser): boolean {
  return user.scope === 'TENANT' && user.roleScope === 'TENANT';
}
