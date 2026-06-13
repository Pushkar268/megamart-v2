import { useEffect, useState } from 'react';
import UserMenu from '../components/UserMenu';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName: string;
};

type SalesSummary = {
  totalSales: number;
  totalTax: number;
  totalDiscount: number;
  totalOrders: number;
};

type LowStockItem = {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  reorderLevel: number;
};

type InventoryValuation = {
  totalItems: number;
  totalUnits: number;
  totalValue: number;
};

type PaymentModeSummary = {
  totalOrders: number;
  cash: number;
  online: number;
  others: number;
  onlineBreakup: {
    upi: number;
    card: number;
  };
};

type ProfitLoss = {
  revenue: number;
  cost: number;
  profit: number;
  loss: number;
  net: number;
};

type AgingItem = {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  availableSince: string;
  agingDays: number;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function toNum(v: unknown) {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function fmtDate(v?: string) {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString();
}

export default function ReportsPage({ token, user, onLogout }: Props) {
  const [start, setStart] = useState<string>(todayISO());
  const [end, setEnd] = useState<string>(todayISO());

  const [salesSummary, setSalesSummary] = useState<SalesSummary | null>(null);
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);
  const [valuation, setValuation] = useState<InventoryValuation | null>(null);
  const [paymentSummary, setPaymentSummary] = useState<PaymentModeSummary | null>(null);
  const [profitLoss, setProfitLoss] = useState<ProfitLoss | null>(null);
  const [aging, setAging] = useState<AgingItem[]>([]);

  const [error, setError] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingLowStock, setLoadingLowStock] = useState(false);
  const [loadingValuation, setLoadingValuation] = useState(false);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [loadingProfitLoss, setLoadingProfitLoss] = useState(false);
  const [loadingAging, setLoadingAging] = useState(false);

  const headers: HeadersInit = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    void loadSalesSummary();
    void loadLowStock();
    void loadValuation();
    void loadPaymentModeSummary();
    void loadProfitLoss();
    void loadAging();
  }, []);

  async function loadSalesSummary() {
    try {
      setLoadingSummary(true);
      setError('');
      const res = await fetch(
        `${apiBase}/reports/sales-summary?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
        { headers },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load sales summary');
      setSalesSummary({
        totalSales: toNum((data as any).totalSales),
        totalTax: toNum((data as any).totalTax),
        totalDiscount: toNum((data as any).totalDiscount),
        totalOrders: toNum((data as any).totalOrders),
      });
    } catch (e: any) {
      setError(e?.message || 'Failed to load sales summary');
    } finally {
      setLoadingSummary(false);
    }
  }

  async function loadLowStock() {
    try {
      setLoadingLowStock(true);
      setError('');
      const res = await fetch(`${apiBase}/reports/low-stock`, { headers });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load low stock');
      setLowStock(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load low stock');
    } finally {
      setLoadingLowStock(false);
    }
  }

  async function loadValuation() {
    try {
      setLoadingValuation(true);
      setError('');
      const res = await fetch(`${apiBase}/reports/inventory-valuation`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load valuation');
      setValuation({
        totalItems: toNum((data as any).totalItems),
        totalUnits: toNum((data as any).totalUnits),
        totalValue: toNum((data as any).totalValue),
      });
    } catch (e: any) {
      setError(e?.message || 'Failed to load valuation');
    } finally {
      setLoadingValuation(false);
    }
  }

  async function loadPaymentModeSummary() {
    try {
      setLoadingPayment(true);
      setError('');
      const res = await fetch(
        `${apiBase}/reports/payment-mode-summary?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
        { headers },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load payment mode summary');

      setPaymentSummary({
        totalOrders: toNum((data as any).totalOrders),
        cash: toNum((data as any).cash),
        online: toNum((data as any).online),
        others: toNum((data as any).others),
        onlineBreakup: {
          upi: toNum((data as any)?.onlineBreakup?.upi),
          card: toNum((data as any)?.onlineBreakup?.card),
        },
      });
    } catch (e: any) {
      setError(e?.message || 'Failed to load payment mode summary');
    } finally {
      setLoadingPayment(false);
    }
  }

  async function loadProfitLoss() {
    try {
      setLoadingProfitLoss(true);
      setError('');
      const res = await fetch(
        `${apiBase}/reports/profit-loss?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
        { headers },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load profit/loss');

      setProfitLoss({
        revenue: toNum((data as any).revenue),
        cost: toNum((data as any).cost),
        profit: toNum((data as any).profit),
        loss: toNum((data as any).loss),
        net: toNum((data as any).net),
      });
    } catch (e: any) {
      setError(e?.message || 'Failed to load profit/loss');
    } finally {
      setLoadingProfitLoss(false);
    }
  }

  async function loadAging() {
    try {
      setLoadingAging(true);
      setError('');
      const res = await fetch(`${apiBase}/reports/aging`, { headers });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error((data as any)?.message || 'Failed to load aging report');
      setAging(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load aging report');
    } finally {
      setLoadingAging(false);
    }
  }

  function loadAllByDate() {
    void loadSalesSummary();
    void loadPaymentModeSummary();
    void loadProfitLoss();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Sales, payment modes, P&L, stock aging, and valuation</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <section className="panel" style={{ marginBottom: 14 }}>
        <div className="panel-title-row">
          <h3>Date Range</h3>
          <button onClick={loadAllByDate}>Load Date Reports</button>
        </div>
        <div className="grid grid-2">
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </section>

      <div className="grid grid-2">
        <section className="panel">
          <div className="panel-title-row">
            <h3>Sales Summary</h3>
            <button onClick={() => void loadSalesSummary()} disabled={loadingSummary}>
              {loadingSummary ? 'Loading...' : 'Load'}
            </button>
          </div>

          <div className="card-list" style={{ marginTop: 10 }}>
            <div className="card-row">
              <div>Total Orders: <strong>{salesSummary?.totalOrders ?? 0}</strong></div>
              <div>Total Sales: <strong>₹{toNum(salesSummary?.totalSales).toFixed(2)}</strong></div>
              <div>Total Tax: <strong>₹{toNum(salesSummary?.totalTax).toFixed(2)}</strong></div>
              <div>Total Discount: <strong>₹{toNum(salesSummary?.totalDiscount).toFixed(2)}</strong></div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title-row">
            <h3>Payment Mode Summary</h3>
            <button className="btn-secondary" onClick={() => void loadPaymentModeSummary()} disabled={loadingPayment}>
              {loadingPayment ? 'Loading...' : 'Load'}
            </button>
          </div>

          <div className="card-list">
            <div className="card-row">
              <div>Total Orders: <strong>{paymentSummary?.totalOrders ?? 0}</strong></div>
              <div>Cash: <strong>₹{toNum(paymentSummary?.cash).toFixed(2)}</strong></div>
              <div>Online: <strong>₹{toNum(paymentSummary?.online).toFixed(2)}</strong></div>
              <div>Others: <strong>₹{toNum(paymentSummary?.others).toFixed(2)}</strong></div>
              <div>UPI: <strong>₹{toNum(paymentSummary?.onlineBreakup?.upi).toFixed(2)}</strong></div>
              <div>Card: <strong>₹{toNum(paymentSummary?.onlineBreakup?.card).toFixed(2)}</strong></div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid grid-2" style={{ marginTop: 14 }}>
        <section className="panel">
          <div className="panel-title-row">
            <h3>Profit & Loss (Selling Price - Cost)</h3>
            <button className="btn-secondary" onClick={() => void loadProfitLoss()} disabled={loadingProfitLoss}>
              {loadingProfitLoss ? 'Loading...' : 'Load'}
            </button>
          </div>

          <div className="card-list">
            <div className="card-row">
              <div>Revenue: <strong>₹{toNum(profitLoss?.revenue).toFixed(2)}</strong></div>
              <div>Cost: <strong>₹{toNum(profitLoss?.cost).toFixed(2)}</strong></div>
              <div>Profit: <strong>₹{toNum(profitLoss?.profit).toFixed(2)}</strong></div>
              <div>Loss: <strong>₹{toNum(profitLoss?.loss).toFixed(2)}</strong></div>
              <div>Net: <strong>₹{toNum(profitLoss?.net).toFixed(2)}</strong></div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title-row">
            <h3>Low Stock</h3>
            <button className="btn-secondary" onClick={() => void loadLowStock()} disabled={loadingLowStock}>
              {loadingLowStock ? 'Loading...' : 'Load'}
            </button>
          </div>

          <div className="card-list">
            {lowStock.map((item) => (
              <div className="card-row" key={item.productId}>
                <div style={{ fontWeight: 700 }}>{item.name}</div>
                <div>SKU: {item.sku}</div>
                <div>Qty: {item.quantity}</div>
                <div>Reorder Level: {item.reorderLevel}</div>
              </div>
            ))}
            {lowStock.length === 0 && !loadingLowStock ? (
              <div style={{ color: 'var(--muted)' }}>No low stock items.</div>
            ) : null}
          </div>
        </section>
      </div>

      <section className="panel" style={{ marginTop: 14 }}>
        <div className="panel-title-row">
          <h3>Inventory Valuation</h3>
          <button className="btn-secondary" onClick={() => void loadValuation()} disabled={loadingValuation}>
            {loadingValuation ? 'Loading...' : 'Load'}
          </button>
        </div>

        <div className="grid grid-2">
          <div className="card-row">
            <div>Total Items</div>
            <div style={{ fontWeight: 700 }}>{valuation?.totalItems ?? 0}</div>
          </div>
          <div className="card-row">
            <div>Total Units</div>
            <div style={{ fontWeight: 700 }}>{valuation?.totalUnits ?? 0}</div>
          </div>
          <div className="card-row" style={{ gridColumn: '1 / -1' }}>
            <div>Total Inventory Value</div>
            <div style={{ fontWeight: 700, fontSize: 22 }}>
              ₹{toNum(valuation?.totalValue).toFixed(2)}
            </div>
          </div>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 14 }}>
        <div className="panel-title-row">
          <h3>Aging Report (Days in Store)</h3>
          <button className="btn-secondary" onClick={() => void loadAging()} disabled={loadingAging}>
            {loadingAging ? 'Loading...' : 'Load'}
          </button>
        </div>

        <div className="card-list" style={{ overflowX: 'auto' }}>
          {aging.length === 0 && !loadingAging ? (
            <div style={{ color: 'var(--muted)' }}>No aging data.</div>
          ) : null}

          {aging.map((a) => (
            <div className="card-row" key={a.productId}>
              <div style={{ fontWeight: 700 }}>{a.name}</div>
              <div>SKU: {a.sku}</div>
              <div>Qty: {a.quantity}</div>
              <div>Available Since: {fmtDate(a.availableSince)}</div>
              <div>Aging Days: <strong>{a.agingDays}</strong></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

