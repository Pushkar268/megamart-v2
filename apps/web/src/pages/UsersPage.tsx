import { useEffect, useState } from 'react';
import UserMenu from '../components/UserMenu';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName?: string;
};

type UserRow = {
  id: string;
  fullName: string;
  email: string;
  status: string;
  role?: { name: string };
};

type AccessLevel = 'NONE' | 'READ' | 'FULL';

type AccessRow = {
  products: AccessLevel;
  inventory: AccessLevel;
  sales: AccessLevel;
  users: AccessLevel;
  reports: AccessLevel;
  purchaseOrders: AccessLevel;
};

type Props = {
  token: string;
  roleName: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function normalizeAccess(v: any): AccessLevel {
  if (v === true) return 'FULL';
  if (v === false) return 'NONE';
  const raw = String(v || '').toUpperCase();
  if (raw === 'READ') return 'READ';
  if (raw === 'FULL') return 'FULL';
  return 'NONE';
}

export default function UsersPage({ token, roleName, user, onLogout }: Props) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [access, setAccess] = useState<AccessRow | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newRole, setNewRole] = useState<'ADMIN' | 'MANAGER' | 'STAFF'>('STAFF');

  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const headers: HeadersInit = { Authorization: `Bearer ${token}` };

  const normalizedRole = (roleName || '').toUpperCase();
  const canManageUsers = normalizedRole === 'ADMIN' || normalizedRole === 'MANAGER';
  const canEditAccess = normalizedRole === 'ADMIN';

  useEffect(() => {
    if (canManageUsers) void loadUsers();
  }, [canManageUsers]);

  async function loadUsers() {
    try {
      setError('');
      const res = await fetch(`${apiBase}/users`, { headers });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load users');

      const list = Array.isArray(data) ? data : [];
      setUsers(list);

      if (!selectedUserId && list.length > 0) {
        setSelectedUserId(list[0].id);
        void loadAccess(list[0].id);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load users');
    }
  }

  async function loadAccess(userId: string) {
    try {
      setError('');
      setOk('');
      const res = await fetch(`${apiBase}/users/${userId}/access`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load access');

      setAccess({
        products: normalizeAccess((data as any).products),
        inventory: normalizeAccess((data as any).inventory),
        sales: normalizeAccess((data as any).sales),
        users: normalizeAccess((data as any).users),
        reports: normalizeAccess((data as any).reports),
        purchaseOrders: normalizeAccess((data as any).purchaseOrders),
      });
    } catch (e: any) {
      setError(e?.message || 'Failed to load access');
    }
  }

  async function saveAccess() {
    if (!selectedUserId || !access) return;

    try {
      setError('');
      setOk('');
      const res = await fetch(`${apiBase}/users/${selectedUserId}/access`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(access),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to update access');
      setOk('Access updated successfully');
    } catch (e: any) {
      setError(e?.message || 'Failed to update access');
    }
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();

    try {
      setError('');
      setOk('');
      const res = await fetch(`${apiBase}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          fullName,
          email,
          password,
          roleName: newRole,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to create user');

      setOk('User created successfully');
      setFullName('');
      setEmail('');
      setPassword('');
      setNewRole('STAFF');

      await loadUsers();
    } catch (e: any) {
      setError(e?.message || 'Failed to create user');
    }
  }

  function AccessSelect({
    label,
    value,
    onChange,
    disabled,
  }: {
    label: string;
    value: AccessLevel;
    onChange: (v: AccessLevel) => void;
    disabled: boolean;
  }) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 8, alignItems: 'center' }}>
        <label>{label}</label>
        <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as AccessLevel)}>
          <option value="NONE">No Access</option>
          <option value="READ">Read</option>
          <option value="FULL">Full</option>
        </select>
      </div>
    );
  }

  if (!canManageUsers) {
    return (
      <div className="page">
        <div className="panel">Users module is available for Admin/Manager only.</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Create users and manage module access</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      <div className="grid grid-2">
        <section className="panel">
          <h3>Create User</h3>
          <form className="grid" onSubmit={createUser}>
            <input
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <select value={newRole} onChange={(e) => setNewRole(e.target.value as any)}>
              <option value="STAFF">STAFF</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button type="submit">Create User</button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-title-row">
            <h3>Access Control</h3>
            <button className="btn-secondary" onClick={() => void loadUsers()}>
              Refresh
            </button>
          </div>

          <div className="grid">
            <select
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                void loadAccess(e.target.value);
              }}
            >
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.email}) - {u.role?.name || '-'}
                </option>
              ))}
            </select>

            {access ? (
              <div className="card-row" style={{ display: 'grid', gap: 8 }}>
                <AccessSelect
                  label="Products"
                  value={access.products}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, products: v })}
                />
                <AccessSelect
                  label="Inventory"
                  value={access.inventory}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, inventory: v })}
                />
                <AccessSelect
                  label="Sales"
                  value={access.sales}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, sales: v })}
                />
                <AccessSelect
                  label="Users"
                  value={access.users}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, users: v })}
                />
                <AccessSelect
                  label="Reports"
                  value={access.reports}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, reports: v })}
                />
                <AccessSelect
                  label="Purchase Orders"
                  value={access.purchaseOrders}
                  disabled={!canEditAccess}
                  onChange={(v) => setAccess({ ...access, purchaseOrders: v })}
                />
              </div>
            ) : (
              <div style={{ color: 'var(--muted)' }}>Select a user to manage access.</div>
            )}

            <button onClick={() => void saveAccess()} disabled={!canEditAccess || !access}>
              Save Access
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
