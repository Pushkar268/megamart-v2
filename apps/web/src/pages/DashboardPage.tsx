import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  price: string | number;
  cost: string | number;
  taxPercent: string | number;
  categoryId?: string;
  inventory?: { quantity: number };
  barcodes?: Array<{ id: string; value: string; isPrimary?: boolean; type?: string }>;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function toNum(v: string | number | undefined | null) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export default function DashboardPage({ token, user, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(false);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('0');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [cost, setCost] = useState('0');
  const [taxPercent, setTaxPercent] = useState('0');
  const [categoryId, setCategoryId] = useState('00000000-0000-0000-0000-000000000001');

  const [barcodeType, setBarcodeType] = useState('EAN-13');
  const [barcode, setBarcode] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');

  const authHeaders: HeadersInit = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    void fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      setError('');
      const res = await fetch(`${apiBase}/products`, { headers: authHeaders });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error('Failed to load products');
      setProducts(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load products');
    }
  }

  function resetForm() {
    setSku('');
    setName('');
    setPrice('0');
    setSellingPrice('0');
    setCost('0');
    setTaxPercent('0');
    setCategoryId('00000000-0000-0000-0000-000000000001');
    setBarcodeType('EAN-13');
    setBarcode('');
    setEditingId(null);
  }

  function onEdit(p: Product) {
    setEditingId(p.id);
    setSku(p.sku || '');
    setName(p.name || '');
    setPrice(String(toNum(p.price)));
    setSellingPrice(String(toNum(p.price)));
    setCost(String(toNum(p.cost)));
    setTaxPercent(String(toNum(p.taxPercent)));
    setCategoryId(p.categoryId || '00000000-0000-0000-0000-000000000001');
    setBarcode(p.barcodes?.[0]?.value || '');
    setBarcodeType(p.barcodes?.[0]?.type || 'EAN-13');
    setOk('');
    setError('');
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setOk('');

    if (!sku.trim() || !name.trim()) {
      setError('SKU and Name are required');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        sku: sku.trim(),
        name: name.trim(),
        price: Number(sellingPrice || price || 0),
        cost: Number(cost || 0),
        taxPercent: Number(taxPercent || 0),
        categoryId: categoryId || '00000000-0000-0000-0000-000000000001',
      };

      let productId = editingId;

      if (editingId) {
        const upd = await fetch(`${apiBase}/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify(payload),
        });
        const updData = await upd.json().catch(() => ({}));
        if (!upd.ok) throw new Error(updData?.message || 'Failed to update product');
      } else {
        const crt = await fetch(`${apiBase}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify(payload),
        });
        const crtData = await crt.json().catch(() => ({}));
        if (!crt.ok) throw new Error(crtData?.message || 'Failed to create product');
        productId = crtData?.id;
      }

      if (productId && barcode.trim()) {
        await fetch(`${apiBase}/products/${productId}/barcodes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({
            value: barcode.trim(),
            type: barcodeType,
          }),
        });
      }

      setOk(editingId ? 'Product updated successfully' : 'Product created successfully');
      resetForm();
      await fetchProducts();
    } catch (e: any) {
      setError(e?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const stockUnits = products.reduce((s, p) => s + toNum(p.inventory?.quantity), 0);
    const inventoryValue = products.reduce(
      (s, p) => s + toNum(p.inventory?.quantity) * toNum(p.cost),
      0,
    );
    return { totalProducts, stockUnits, inventoryValue };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;

    return products.filter((p) => {
      const barcodeValues = (p.barcodes || []).map((b) => (b.value || '').toLowerCase());
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        barcodeValues.some((v) => v.includes(q))
      );
    });
  }, [products, productSearch]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Product creation, edit, barcode lookup, and product list</p>
        </div>
        <UserMenu user={user} token={token} onLogout={onLogout} />
      </div>

      <div className="top-links" style={{ marginBottom: 12 }}>
        <Link to="/products">Products</Link>
        <Link to="/inventory">Inventory</Link>
        <Link to="/sales">Sales</Link>
        <Link to="/reports">Reports</Link>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      <div className="panel" style={{ marginBottom: 12 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <div style={{ fontWeight: 700 }}>Products</div>
          <div style={{ fontWeight: 700 }}>Stock Units</div>
          <div style={{ fontWeight: 700 }}>Inventory Value</div>

          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.totalProducts}</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{stats.stockUnits}</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>{Math.round(stats.inventoryValue)}</div>
        </div>
      </div>

      <div className="grid grid-2">
        <section className="panel">
          <h2 style={{ marginTop: 0 }}>{editingId ? 'Edit Product' : 'Create Product'}</h2>

          <form onSubmit={onSubmit} className="grid" style={{ gap: 8 }}>
            <input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} />
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />

            <input
              placeholder="Price (optional)"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <input
              placeholder="Selling Price"
              type="number"
              min="0"
              step="0.01"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
            />

            <input
              placeholder="Cost"
              type="number"
              min="0"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />

            <input
              placeholder="Tax %"
              type="number"
              min="0"
              step="0.01"
              value={taxPercent}
              onChange={(e) => setTaxPercent(e.target.value)}
            />

            <select value={barcodeType} onChange={(e) => setBarcodeType(e.target.value)}>
              <option value="EAN-13">EAN-13</option>
              <option value="EAN-8">EAN-8</option>
              <option value="UPC-A">UPC-A</option>
              <option value="CODE128">CODE128</option>
              <option value="QR">QR</option>
            </select>

            <input
              placeholder="Barcode (optional)"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
            />

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
              </button>
              {editingId ? (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h2 style={{ marginTop: 0, marginBottom: 0 }}>Products</h2>
            <button className="btn-secondary" onClick={() => void fetchProducts()}>
              Refresh
            </button>
          </div>

          <div style={{ marginTop: 10, marginBottom: 10 }}>
            <input
              placeholder="Search by name, SKU, or barcode"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
            />
          </div>

          <div className="card-list" style={{ maxHeight: 600, overflow: 'auto' }}>
            {products.length === 0 ? <div style={{ color: 'var(--muted)' }}>No products yet.</div> : null}
            {products.length > 0 && filteredProducts.length === 0 ? (
              <div style={{ color: 'var(--muted)' }}>No matching products.</div>
            ) : null}
            {filteredProducts.map((p) => (
              <div key={p.id} className="card-row" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, textTransform: 'uppercase' }}>{p.name}</div>
                  <div style={{ color: 'var(--muted)' }}>SKU: {p.sku}</div>
                  <div>
                    Price: ₹{toNum(p.price).toFixed(2)} | Cost: ₹{toNum(p.cost).toFixed(2)} | Tax:{' '}
                    {toNum(p.taxPercent)}%
                  </div>
                  <div>Stock: {toNum(p.inventory?.quantity)}</div>
                  {p.barcodes?.length ? (
                    <div style={{ color: 'var(--muted)' }}>
                      Barcode: {p.barcodes[0].value}
                      {p.barcodes[0].type ? ` (${p.barcodes[0].type})` : ''}
                    </div>
                  ) : null}
                </div>
                <button onClick={() => onEdit(p)}>Edit</button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

