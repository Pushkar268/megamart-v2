/**
 * Multi-tenant session shape and localStorage helpers.
 *
 * The backend is the source of truth for tenantId/roleName/storeIds — this
 * module only stores and re-reads what login already returned. It never
 * invents or widens access; a user picking a store here is validated
 * server-side on every request (JwtStrategy re-derives storeIds from the DB,
 * and the X-Store-Id header is checked against that list — see
 * apps/api/src/auth/tenant-scope.util.ts).
 */

export type AuthScope = 'PLATFORM' | 'TENANT';

export type SessionUser = {
  id: string;
  fullName: string;
  email: string;
  scope: AuthScope;
  // PLATFORM
  platformRoleName?: string;
  // TENANT
  tenantId?: string;
  roleId?: string;
  roleName?: string;
  roleScope?: 'TENANT' | 'STORE';
  storeIds?: string[];
};

const ACTIVE_STORE_KEY = 'activeStoreId';

export function getActiveStoreId(): string | null {
  return localStorage.getItem(ACTIVE_STORE_KEY);
}

export function setActiveStoreId(storeId: string) {
  localStorage.setItem(ACTIVE_STORE_KEY, storeId);
}

export function clearActiveStoreId() {
  localStorage.removeItem(ACTIVE_STORE_KEY);
}

/** A TENANT-scope user with a STORE-scope role needs to pick a store before
 * they can do anything — TENANT-scope roles (admin/manager) act across every
 * store implicitly and never need this. */
export function needsStoreSelection(user: SessionUser | null): boolean {
  if (!user || user.scope !== 'TENANT') return false;
  if (user.roleScope !== 'STORE') return false;
  const stores = user.storeIds || [];
  if (stores.length <= 1) return false;
  const active = getActiveStoreId();
  return !active || !stores.includes(active);
}

/** For a STORE-scope user with exactly one store, select it automatically —
 * there's nothing to ask them, and it keeps single-store cashiers unaffected
 * by any of this. */
export function autoSelectSingleStore(user: SessionUser | null) {
  if (!user || user.scope !== 'TENANT' || user.roleScope !== 'STORE') return;
  const stores = user.storeIds || [];
  if (stores.length === 1) setActiveStoreId(stores[0]);
}
