import { ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from './authenticated-user';

/**
 * Resolves and validates the store a request is acting on.
 *
 * `requestedStoreId` may come from a request body/query (e.g. "which store
 * is this sale for") — it is NEVER trusted on its own. It is only accepted
 * if it's inside the caller's server-derived `storeIds` (see
 * JwtStrategy.validate). This is what stops "change storeId in the request"
 * attacks: the store list itself is never client-supplied.
 *
 * Platform-scope callers have no storeIds and must use platform-only
 * endpoints instead — this function always denies them.
 */
export function assertStoreInScope(user: AuthenticatedUser, requestedStoreId: string): string {
  if (user.scope !== 'TENANT' || !user.storeIds?.includes(requestedStoreId)) {
    throw new ForbiddenException('You do not have access to this store');
  }
  return requestedStoreId;
}

/**
 * For STORE-scope roles with exactly one assigned store, resolves that
 * store implicitly (the common case: a cashier assigned to one store).
 * For users with multiple stores, the caller must specify which store
 * explicitly (via body/query/header) — there is no safe default to guess.
 */
export function resolveSingleStoreId(user: AuthenticatedUser): string {
  if (user.scope !== 'TENANT' || !user.storeIds || user.storeIds.length === 0) {
    throw new ForbiddenException('You are not assigned to any store');
  }
  if (user.storeIds.length > 1) {
    throw new ForbiddenException('Multiple stores available — specify storeId explicitly');
  }
  return user.storeIds[0];
}

/**
 * Resolves the store a request acts on from (in order): an explicit
 * bodyStoreId, the X-Store-Id header, or — if the caller only has one
 * store — that store implicitly. Every candidate is validated against the
 * caller's server-derived storeIds; there is no path here that trusts
 * client input on its own.
 */
export function resolveActiveStoreId(
  user: AuthenticatedUser,
  bodyStoreId?: string,
  headerStoreId?: string,
): string {
  const requested = bodyStoreId || headerStoreId;
  return requested ? assertStoreInScope(user, requested) : resolveSingleStoreId(user);
}

export function requireTenantId(user: AuthenticatedUser): string {
  if (user.scope !== 'TENANT' || !user.tenantId) {
    throw new ForbiddenException('This action requires a tenant context');
  }
  return user.tenantId;
}
