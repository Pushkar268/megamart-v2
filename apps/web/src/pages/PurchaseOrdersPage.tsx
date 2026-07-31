import { useEffect, useState } from 'react';
import UserMenu from '../components/UserMenu';

type UserInfo = { id?: string; fullName: string; email: string; roleName?: string };
type Product = { id: string; name: string; sku: string };

type POItem = {
  id: string;
  productId: string;
  quantity: number;
  receivedQty: number;
  unitCost: string | number;
  product?: Product;
};

type PO = {
  id: string;
  poNumber: string;
  supplierName: string;
  supplierMobile?: string | null;
  supplierEmail?: string | null;
  notes?: string | null;
  status: string;
  totalAmount: string | number;
  createdAt: string;
  items: POItem[];
};

type CreateRow = { productId: string; quantity: number; unitCost: number };
type ReceiveRow = {
  purchaseOrderItemId: string;
  batchNo: string;
  productionDate: string;
  expiryDate: string;
  qtyReceived: number;
  unitCost: number;
  totalCost: number;
};

type Props = { token: string; user: UserInfo; onLogout: () => void };

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export default function PurchaseOrdersPage({ token, user, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<PO[]>([]);
  const [suppliers, setSuppliers] = useState<
    Array<{
      id: string;
      name: string;
      contactNo?: string;
      address?: string | null;
      gstNo?: string | null;
    }>
  >([]);

  const [supplierName, setSupplierName] = useState('');
  const [supplierMobile, setSupplierMobile] = useState('');
  const [supplierEmail, setSupplierEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState<CreateRow[]>([{ productId: '', quantity: 1, unitCost: 0 }]);

  const [selectedPoId, setSelectedPoId] = useState<string | null>(null);
  const [receiveRows, setReceiveRows] = useState<Record<string, ReceiveRow>>({});

  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const authHeaders: HeadersInit = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setError('');

    const [pRes, oRes, sRes] = await Promise.all([
      fetch(`${apiBase}/products`, { headers: authHeaders }),
      fetch(`${apiBase}/purchase-orders`, { headers: authHeaders }),
      fetch(`${apiBase}/suppliers`, { headers: authHeaders }),
    ]);

    const pData = await pRes.json().catch(() => []);
    const oData = await oRes.json().catch(() => []);
    const sData = await sRes.json().catch(() => []);

    if (pRes.ok) setProducts(Array.isArray(pData) ? pData : []);
    else setError((pData as any)?.message || 'Failed to load products');

    if (oRes.ok) setOrders(Array.isArray(oData) ? oData : []);
    else setError((oData as any)?.message || 'Failed to load purchase orders');

    if (sRes.ok) setSuppliers(Array.isArray(sData) ? sData : []);
  }

  async function createPO() {
    try {
      setError('');
      setOk('');

      const items = rows.filter((r) => r.productId && r.quantity > 0);
      if (!supplierName.trim()) throw new Error('Supplier name is required');
      if (!items.length) throw new Error('Add at least one item');

      const res = await fetch(`${apiBase}/purchase-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          supplierName: supplierName.trim(),
          supplierMobile: supplierMobile.trim() || undefined,
          supplierEmail: supplierEmail.trim() || undefined,
          notes: notes.trim() || undefined,
          items,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to create PO');

      setSupplierName('');
      setSupplierMobile('');
      setSupplierEmail('');
      setNotes('');
      setRows([{ productId: '', quantity: 1, unitCost: 0 }]);
      setOk('Purchase order created');
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to create PO');
    }
  }

  function openReceive(po: PO) {
    setSelectedPoId(po.id);

    const map: Record<string, ReceiveRow> = {};
    for (const item of po.items) {
      const pending = Math.max(0, Number(item.quantity) - Number(item.receivedQty));
      map[item.id] = {
        purchaseOrderItemId: item.id,
        batchNo: '',
        productionDate: '',
        expiryDate: '',
        qtyReceived: pending,
        unitCost: Number(item.unitCost || 0),
        totalCost: pending * Number(item.unitCost || 0),
      };
    }
    setReceiveRows(map);
  }

  function updateReceiveRow(itemId: string, patch: Partial<ReceiveRow>) {
    setReceiveRows((prev) => {
      const current = prev[itemId];
      const next = { ...current, ...patch };
      if (patch.qtyReceived !== undefined || patch.unitCost !== undefined) {
        next.totalCost = Number(next.qtyReceived || 0) * Number(next.unitCost || 0);
      }
      return { ...prev, [itemId]: next };
    });
  }

  async function submitReceive(po: PO) {
    try {
      setError('');
      setOk('');

      const payloadItems = Object.values(receiveRows).filter((r) => Number(r.qtyReceived) > 0);
      if (!payloadItems.length) throw new Error('Enter qty received for at least one row');

      for (const row of payloadItems) {
        if (!row.batchNo.trim()) throw new Error('Batch no is required for all received rows');
      }

      const res = await fetch(`${apiBase}/purchase-orders/${po.id}/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          items: payloadItems.map((r) => ({
            purchaseOrderItemId: r.purchaseOrderItemId,
            batchNo: r.batchNo.trim(),
            productionDate: r.productionDate || undefined,
            expiryDate: r.expiryDate || undefined,
            qtyReceived: Number(r.qtyReceived),
            unitCost: Number(r.unitCost),
            totalCost: Number(r.totalCost),
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to receive PO');

      setSelectedPoId(null);
      setReceiveRows({});
      setOk('PO received and inventory updated');
      await load();
    } catch (e: any) {
      setError(e?.message || 'Failed to receive PO');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchase Orders</h1>
          <p className="page-subtitle">Create, track and receive POs</p>
        </div>
        <UserMenu user={user} token={token} onLogout={onLogout} />
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Create Purchase Order</h3>

          <div className="grid" style={{ gap: 8 }}>
            <input
              list="supplier-options"
              placeholder="Supplier Name"
              value={supplierName}
              onChange={(e) => {
                const val = e.target.value;
                setSupplierName(val);

                const match = suppliers.find((s) => s.name.toLowerCase() === val.toLowerCase());
                if (match) setSupplierMobile(match.contactNo || '');
              }}
            />
            <datalist id="supplier-options">
              {suppliers.map((s) => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>

            <input
              placeholder="Supplier Mobile"
              value={supplierMobile}
              onChange={(e) => setSupplierMobile(e.target.value)}
            />
            <input
              placeholder="Supplier Email"
              value={supplierEmail}
              onChange={(e) => setSupplierEmail(e.target.value)}
            />
            <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <h4 style={{ marginTop: 12 }}>Items</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            {rows.map((r, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 120px', gap: 8 }}>
                <select
                  value={r.productId}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx].productId = e.target.value;
                    setRows(next);
                  }}
                >
                  <option value="">Select Product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={1}
                  value={r.quantity}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx].quantity = Number(e.target.value || 1);
                    setRows(next);
                  }}
                />

                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={r.unitCost}
                  onChange={(e) => {
                    const next = [...rows];
                    next[idx].unitCost = Number(e.target.value || 0);
                    setRows(next);
                  }}
                />
              </div>
            ))}
          </div>

          <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
            <button
              className="btn-secondary"
              onClick={() => setRows((prev) => [...prev, { productId: '', quantity: 1, unitCost: 0 }])}
            >
              Add Row
            </button>
            <button onClick={() => void createPO()}>Create PO</button>
          </div>
        </section>

        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Purchase Orders</h3>

          <div className="card-list" style={{ maxHeight: 540, overflow: 'auto' }}>
            {orders.length === 0 ? <div style={{ color: 'var(--muted)' }}>No purchase orders yet.</div> : null}

            {orders.map((po) => {
              const totalPending = po.items.reduce(
                (s, i) => s + Math.max(0, Number(i.quantity) - Number(i.receivedQty)),
                0,
              );
              const canReceive = totalPending > 0;

              return (
                <div key={po.id} className="card-row" style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{po.poNumber}</div>
                      <div>{po.supplierName}</div>
                      <div style={{ color: 'var(--muted)' }}>
                        Status: {po.status} | Pending Qty: {totalPending}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div>Total: ₹{Number(po.totalAmount).toFixed(2)}</div>
                      <button
                        className="btn-secondary"
                        onClick={() => openReceive(po)}
                        style={{ marginTop: 6 }}
                        disabled={!canReceive}
                        title={canReceive ? 'Receive' : 'Fully received'}
                      >
                        Receive
                      </button>
                    </div>
                  </div>

                  {selectedPoId === po.id && (
                    <div style={{ marginTop: 10, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                      <h4 style={{ margin: 0, marginBottom: 8 }}>Receive Details</h4>

                      <div style={{ display: 'grid', gap: 8 }}>
                        {po.items.map((item) => {
                          const row = receiveRows[item.id];
                          const pending = Math.max(0, Number(item.quantity) - Number(item.receivedQty));

                          return (
                            <div key={item.id} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: 8 }}>
                              <div style={{ marginBottom: 8 }}>
                                <strong>{item.product?.name || item.productId}</strong>
                                <span style={{ marginLeft: 8, color: 'var(--muted)' }}>Pending: {pending}</span>
                              </div>

                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: '1.2fr 1fr 1fr .8fr .8fr .9fr',
                                  gap: 8,
                                  alignItems: 'end',
                                }}
                              >
                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Batch No</label>
                                  <input
                                    placeholder="Batch No"
                                    value={row?.batchNo || ''}
                                    onChange={(e) => updateReceiveRow(item.id, { batchNo: e.target.value })}
                                    disabled={pending <= 0}
                                  />
                                </div>

                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>
                                    Production Date
                                  </label>
                                  <input
                                    type="date"
                                    value={row?.productionDate || ''}
                                    onChange={(e) => updateReceiveRow(item.id, { productionDate: e.target.value })}
                                    disabled={pending <= 0}
                                  />
                                </div>

                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>
                                    Expiry Date
                                  </label>
                                  <input
                                    type="date"
                                    value={row?.expiryDate || ''}
                                    onChange={(e) => updateReceiveRow(item.id, { expiryDate: e.target.value })}
                                    disabled={pending <= 0}
                                  />
                                </div>

                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>
                                    Qty Received
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={pending}
                                    value={row?.qtyReceived ?? 0}
                                    onChange={(e) =>
                                      updateReceiveRow(item.id, { qtyReceived: Number(e.target.value || 0) })
                                    }
                                    disabled={pending <= 0}
                                  />
                                </div>

                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Price</label>
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={row?.unitCost ?? 0}
                                    onChange={(e) => updateReceiveRow(item.id, { unitCost: Number(e.target.value || 0) })}
                                    disabled={pending <= 0}
                                  />
                                </div>

                                <div>
                                  <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Total Cost</label>
                                  <input type="number" value={row?.totalCost ?? 0} readOnly />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                        <button onClick={() => void submitReceive(po)}>Submit Receive</button>
                        <button className="btn-secondary" onClick={() => setSelectedPoId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

