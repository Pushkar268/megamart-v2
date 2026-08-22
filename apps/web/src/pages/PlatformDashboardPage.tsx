import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

type Dashboard = {
  totalTenants: number;
  activeTenants: number;
  totalStores: number;
  activeUsers: number;
  platformSales: { totalOrders: number; totalAmount: number };
  tenants: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    storeCount: number;
    userCount: number;
  }>;
};

export default function PlatformDashboardPage({ token }: { token: string }) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setData(await apiFetch<Dashboard>('/platform/dashboard', { token }));
      } catch (e: any) {
        setError(e?.message || 'Failed to load dashboard');
      }
    })();
  }, [token]);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;

  return (
    <div>
      <h1>Platform Dashboard</h1>
      <p className="muted">
        Platform-wide metrics — this view aggregates across every tenant, which is only ever
        possible from this super-user-only screen.
      </p>

      <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', margin: '1.5rem 0' }}>
        <StatCard label="Total Tenants" value={data.totalTenants} />
        <StatCard label="Active Tenants" value={data.activeTenants} />
        <StatCard label="Total Stores" value={data.totalStores} />
        <StatCard label="Active Users" value={data.activeUsers} />
      </div>

      <div className="stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Platform Orders" value={data.platformSales.totalOrders} />
        <StatCard label="Platform Sales" value={`₹${data.platformSales.totalAmount.toFixed(2)}`} />
      </div>

      <h2>Tenants</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Stores</th>
            <th>Users</th>
          </tr>
        </thead>
        <tbody>
          {data.tenants.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              <td>{t.slug}</td>
              <td>{t.status}</td>
              <td>{t.storeCount}</td>
              <td>{t.userCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-card" style={{ border: '1px solid var(--line, #ddd)', borderRadius: 8, padding: '1rem' }}>
      <div className="muted">{label}</div>
      <div style={{ fontSize: '1.75rem', fontWeight: 600 }}>{value}</div>
    </div>
  );
}
