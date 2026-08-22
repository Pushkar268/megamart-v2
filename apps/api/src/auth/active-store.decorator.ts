import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Reads the client-suggested active store from the X-Store-Id header — a
 * convenience for STORE-scope users with more than one assigned store
 * (the frontend's store-selector sets this). It is NEVER trusted on its
 * own: callers must still pass it through assertStoreInScope()/
 * resolveSingleStoreId() (see tenant-scope.util.ts), which validate it
 * against the caller's server-derived storeIds before it's used for
 * anything.
 */
export const ActiveStore = createParamDecorator((_data: unknown, ctx: ExecutionContext): string | undefined => {
  const request = ctx.switchToHttp().getRequest();
  const header = request.headers['x-store-id'];
  return Array.isArray(header) ? header[0] : header;
});
