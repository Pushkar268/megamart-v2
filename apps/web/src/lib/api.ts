/**
 * Shared API client (Phase 0).
 * Default base `/api` — Vite proxies to the Nest API in local dev.
 */

export const apiBase = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api'
).replace(/\/$/, '');

export function bearerHeaders(token: string, json = false): HeadersInit {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');
  localStorage.removeItem('access');
  localStorage.removeItem('activeStoreId');
}

function resolveUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${apiBase}${path.startsWith('/') ? path : `/${path}`}`;
}

function messageFromBody(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const msg = (data as { message?: string | string[] }).message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string' && msg.trim()) return msg;
  return fallback;
}

export type ApiFetchOptions = RequestInit & {
  token?: string | null;
  json?: boolean;
};

/**
 * fetch wrapper: auth header, JSON errors, 401 clears session and sends to login.
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { token, json, headers, ...rest } = options;
  const activeStoreId = localStorage.getItem('activeStoreId');
  const merged: Record<string, string> = {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    // Which store this request acts on, for STORE-scope users with more than
    // one assigned store. The server re-validates this against the caller's
    // actual authorized stores on every request — this header is a
    // convenience for routing, never a trust boundary by itself.
    ...(activeStoreId ? { 'X-Store-Id': activeStoreId } : {}),
  };

  if (headers) {
    const h = new Headers(headers);
    h.forEach((value, key) => {
      merged[key] = value;
    });
  }

  const res = await fetch(resolveUrl(path), { ...rest, headers: merged });

  if (res.status === 401) {
    clearSession();
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.assign('/login');
    }
  }

  if (res.status === 403) {
    // leave session; caller handles insufficient permissions
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      messageFromBody(data, res.statusText || 'Request failed'),
      res.status,
      data,
    );
  }

  return data as T;
}
