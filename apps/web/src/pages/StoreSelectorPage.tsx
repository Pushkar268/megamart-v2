import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { setActiveStoreId, type SessionUser } from '../lib/session';

type Store = { id: string; name: string; code: string };

/**
 * Shown when a STORE-scope user has more than one assigned store. The
 * selection is a UX convenience only — every subsequent request still
 * carries the caller's storeIds server-side, and the backend rejects a
 * store not in that list (see assertStoreInScope in the API), so this
 * screen can't be used to grant access to a store the user doesn't have.
 */
export default function StoreSelectorPage({
  token,
  user,
  onSelected,
  onLogout,
}: {
  token: string;
  user: SessionUser;
  onSelected: () => void;
  onLogout: () => void;
}) {
  const [stores, setStores] = useState<Store[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // /stores/mine returns exactly the caller's own authorized stores
        // (server-derived from the JWT) — never another tenant's or a
        // platform-only view.
        const list = await apiFetch<Store[]>('/stores/mine', { token });
        setStores(list);
      } catch (e: any) {
        setError(e?.message || 'Could not load stores');
      } finally {
        setLoading(false);
      }
    })();
  }, [token, user]);

  const choose = (storeId: string) => {
    setActiveStoreId(storeId);
    onSelected();
  };

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="login-badge">Store selection</div>
        <h1>Which store are you working at?</h1>
        <p>You're assigned to more than one store — pick one to continue.</p>
      </div>

      <div className="login-card">
        <h2>Select a store</h2>
        {error && <div className="error">{error}</div>}
        {loading && <p className="muted">Loading stores…</p>}

        <div className="form" style={{ gap: '0.75rem' }}>
          {stores.map((s) => (
            <button
              key={s.id}
              type="button"
              className="primary-btn"
              onClick={() => choose(s.id)}
            >
              {s.name} {s.code ? `(${s.code})` : ''}
            </button>
          ))}
        </div>

        <div className="login-foot">
          <button type="button" className="btn-logout" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
