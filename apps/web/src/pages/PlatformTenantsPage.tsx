import { Fragment, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED';
  _count?: { stores: number; users: number };
};

type Store = { id: string; name: string; code: string; status: string };

export default function PlatformTenantsPage({ token }: { token: string }) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const [newTenantName, setNewTenantName] = useState('');

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [storeName, setStoreName] = useState('');
  const [storeCode, setStoreCode] = useState('');

  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const load = async () => {
    try {
      setTenants(await apiFetch<Tenant[]>('/platform/tenants', { token }));
    } catch (e: any) {
      setError(e?.message || 'Failed to load tenants');
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const createTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    try {
      await apiFetch('/platform/tenants', {
        method: 'POST',
        json: true,
        token,
        body: JSON.stringify({ name: newTenantName }),
      });
      setNewTenantName('');
      setOk('Tenant created');
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to create tenant');
    }
  };

  const updateStatus = async (id: string, status: 'ACTIVE' | 'SUSPENDED') => {
    try {
      await apiFetch(`/platform/tenants/${id}`, {
        method: 'PATCH',
        json: true,
        token,
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to update tenant');
    }
  };

  const expand = async (tenant: Tenant) => {
    if (expandedId === tenant.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(tenant.id);
    setError('');
    try {
      const full = await apiFetch<{ stores: Store[] }>(`/platform/tenants/${tenant.id}`, { token });
      setStores(full.stores);
    } catch (e: any) {
      setError(e?.message || 'Failed to load tenant detail');
    }
  };

  const createStore = async (tenantId: string, e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch(`/platform/tenants/${tenantId}/stores`, {
        method: 'POST',
        json: true,
        token,
        body: JSON.stringify({ name: storeName, code: storeCode }),
      });
      setStoreName('');
      setStoreCode('');
      const full = await apiFetch<{ stores: Store[] }>(`/platform/tenants/${tenantId}`, { token });
      setStores(full.stores);
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to create store');
    }
  };

  const createAdmin = async (tenantId: string, e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    try {
      await apiFetch(`/platform/tenants/${tenantId}/admin`, {
        method: 'POST',
        json: true,
        token,
        body: JSON.stringify({ fullName: adminName, email: adminEmail, password: adminPassword }),
      });
      setAdminName('');
      setAdminEmail('');
      setAdminPassword('');
      setOk('Tenant admin created');
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to create tenant admin');
    }
  };

  return (
    <div>
      <h1>Tenants</h1>
      <p className="muted">
        Onboarding flow: create a tenant → add its stores → create its first admin login.
      </p>

      {error && <div className="error">{error}</div>}
      {ok && <div className="ok">{ok}</div>}

      <form onSubmit={createTenant} className="form" style={{ maxWidth: 420, margin: '1rem 0' }}>
        <label>
          New tenant name
          <input value={newTenantName} onChange={(e) => setNewTenantName(e.target.value)} required />
        </label>
        <button type="submit" className="primary-btn">Create Tenant</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Stores</th>
            <th>Users</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {tenants.map((t) => (
            <Fragment key={t.id}>
              <tr>
                <td>{t.name}</td>
                <td>{t.slug}</td>
                <td>{t.status}</td>
                <td>{t._count?.stores ?? '—'}</td>
                <td>{t._count?.users ?? '—'}</td>
                <td>
                  <button type="button" onClick={() => expand(t)}>
                    {expandedId === t.id ? 'Hide' : 'Manage'}
                  </button>
                  {t.status === 'ACTIVE' ? (
                    <button type="button" onClick={() => updateStatus(t.id, 'SUSPENDED')}>
                      Suspend
                    </button>
                  ) : (
                    <button type="button" onClick={() => updateStatus(t.id, 'ACTIVE')}>
                      Reactivate
                    </button>
                  )}
                </td>
              </tr>
              {expandedId === t.id && (
                <tr>
                  <td colSpan={6}>
                    <div style={{ display: 'flex', gap: '2rem', padding: '1rem 0' }}>
                      <div>
                        <h3>Stores</h3>
                        <ul>
                          {stores.map((s) => (
                            <li key={s.id}>
                              {s.name} ({s.code}) — {s.status}
                            </li>
                          ))}
                        </ul>
                        <form onSubmit={(e) => createStore(t.id, e)} className="form">
                          <label>
                            Store name
                            <input value={storeName} onChange={(e) => setStoreName(e.target.value)} required />
                          </label>
                          <label>
                            Store code
                            <input value={storeCode} onChange={(e) => setStoreCode(e.target.value)} required />
                          </label>
                          <button type="submit" className="primary-btn">Add Store</button>
                        </form>
                      </div>

                      <div>
                        <h3>First Tenant Admin</h3>
                        <form onSubmit={(e) => createAdmin(t.id, e)} className="form">
                          <label>
                            Full name
                            <input value={adminName} onChange={(e) => setAdminName(e.target.value)} required />
                          </label>
                          <label>
                            Email
                            <input
                              type="email"
                              value={adminEmail}
                              onChange={(e) => setAdminEmail(e.target.value)}
                              required
                            />
                          </label>
                          <label>
                            Password
                            <input
                              type="password"
                              value={adminPassword}
                              onChange={(e) => setAdminPassword(e.target.value)}
                              required
                            />
                          </label>
                          <button type="submit" className="primary-btn">Create Admin</button>
                        </form>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
