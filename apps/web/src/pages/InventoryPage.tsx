import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import UserMenu from '../components/UserMenu';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName?: string;
};

type Product = {
  id: string;
  sku: string;
  name: string;
  cost: string | number;
  inventory?: {
    quantity: number;
    reorderLevel: number;
  } | null;
};

type Props = {
  token: string;
  roleName: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function toNum(v: string | number | undefined | null) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export default function InventoryPage({ token, roleName, user, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [delta, setDelta] = useState<number>(0);
  const [reason, setReason] = useState('Manual adjustment');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  const headers: HeadersInit = { Authorization: `Bearer ${token}` };
  const canAdjust = roleName === 'ADMIN' || roleName === 'MANAGER';

  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + toNum(p.inventory?.quantity), 0),
    [products],
  );

  async function loadProducts() {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${apiBase}/products`, { headers });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error(data?.message || 'Failed to load inventory');
      const list = Array.isArray(data) ? data : [];
      setProducts(list);
      if (!selectedProductId && list.length > 0) setSelectedProductId(list[0].id);
    } catch (e: any) {
      setError(e?.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  async function adjustInventory(e: FormEvent) {
    e.preventDefault();
    setError('');
    setOk('');

    if (!canAdjust) {
      setError('Only ADMIN/MANAGER can adjust inventory');
      return;
    }
    if (!selectedProductId) {
      setError('Select a product');
      return;
    }
    if (!Number.isFinite(Number(delta)) || Number(delta) === 0) {
      setError('Delta must be a non-zero number');
      return;
    }

    try {
      const res = await fetch(`${apiBase}/inventory/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          productId: selectedProductId,
          delta: Number(delta),
          reason: reason.trim() || 'Manual adjustment',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Adjustment failed');
      setOk('Inventory updated');
      setDelta(0);
      await loadProducts();
    } catch (e: any) {
      setError(e?.message || 'Adjustment failed');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory Management</h1>
          <p className="page-subtitle">Stock visibility and manual adjustments</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      <div className="grid grid-2">
        <section className="panel">
          <div className="panel-title-row">
            <h3 style={{ margin: 0 }}>Stock Overview</h3>
            <button className="btn-secondary" onClick={() => void loadProducts()}>
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
          <div style={{ marginBottom: 10, color: 'var(--muted)' }}>
            Total Units: <strong>{totalUnits}</strong>
          </div>
          <div className="card-list" style={{ maxHeight: 520, overflow: 'auto' }}>
            {products.map((p) => (
              <div key={p.id} className="card-row">
                <div style={{ fontWeight: 700 }}>{p.name}</div>
                <div>SKU: {p.sku}</div>
                <div>Qty: {toNum(p.inventory?.quantity)}</div>
                <div>Reorder: {toNum(p.inventory?.reorderLevel)}</div>
              </div>
            ))}
            {products.length === 0 ? <div style={{ color: 'var(--muted)' }}>No products.</div> : null}
          </div>
        </section>

        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Adjust Inventory</h3>
          <form className="grid" onSubmit={adjustInventory}>
            <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Delta (e.g. +5 or -2)"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
            />

            <input
              placeholder="Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <button type="submit" disabled={!canAdjust}>
              {canAdjust ? 'Apply Adjustment' : 'Read-only (STAFF)'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

