import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import UserMenu from '../components/UserMenu';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName?: string;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

type SaleListItem = {
  id: string;
  invoiceNo?: string | null;
  totalAmount: string | number;
  createdAt: string;
  status?: string;
};

type SaleItem = {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
  product?: {
    id: string;
    name: string;
    sku?: string;
    price?: string | number;
  };
};

type SaleDetails = {
  id: string;
  invoiceNo?: string | null;
  totalAmount: string | number;
  taxAmount?: string | number;
  discountAmount?: string | number;
  createdAt: string;
  status?: string;
  payment?: {
    method?: string;
    amount?: string | number;
  } | null;
  items: SaleItem[];
};

type StoredCustomer = {
  name?: string;
  mobile?: string;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function toNumber(v: string | number | undefined | null) {
  if (v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatDateTime(v?: string | Date) {
  const d = v ? new Date(v) : new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

function getStoredCustomer(saleId?: string): StoredCustomer {
  if (!saleId) return {};
  try {
    const raw = localStorage.getItem(`saleCustomer:${saleId}`);
    if (!raw) return {};
    return JSON.parse(raw) as StoredCustomer;
  } catch {
    return {};
  }
}

function Receipt({ sale }: { sale: SaleDetails }) {
  const storedCustomer = getStoredCustomer(sale?.id);
  const items = sale?.items || [];

  const totalQty = useMemo(
    () => items.reduce((sum, i) => sum + toNumber(i.quantity), 0),
    [items],
  );

  const totalSaving = useMemo(
    () =>
      items.reduce((sum, i) => {
        const mrp = toNumber(i?.product?.price);
        const rate = toNumber(i.unitPrice);
        return sum + Math.max(0, (mrp - rate) * toNumber(i.quantity));
      }, 0),
    [items],
  );

  return (
    <div id="thermal-receipt" className="thermal-receipt">
      <div className="r-center r-title">GBS MegaMart</div>
      <div className="r-center">Thana Road, Azad Nagar, Gopalganj - 841428 (Bihar)</div>
      <div className="r-row">
        <span>GSTIN: 10ENAPC5941D1ZN</span>
        <span>Contact: 88095xxxxx</span>
      </div>

      <div className="r-row r-gap">
        <span>Inv No: {sale.invoiceNo || sale.id}</span>
        <span>Date: {formatDateTime(sale.createdAt)}</span>
      </div>

      {(storedCustomer.name || storedCustomer.mobile) && (
        <div className="r-row">
          <span>{storedCustomer.name ? `Customer: ${storedCustomer.name}` : ''}</span>
          <span>{storedCustomer.mobile ? `Mob: ${storedCustomer.mobile}` : ''}</span>
        </div>
      )}

      <div className="r-sep" />
      <div className="r-head">
        <span>MRP</span>
        <span>DISC</span>
        <span>RATE</span>
        <span>QTY</span>
        <span>AMT</span>
      </div>
      <div className="r-sep" />

      {items.map((it) => {
        const mrp = toNumber(it?.product?.price);
        const rate = toNumber(it.unitPrice);
        const qty = toNumber(it.quantity);
        const disc = Math.max(0, mrp - rate);
        const amt = toNumber(it.lineTotal);

        return (
          <div key={it.id} className="r-item">
            <div className="r-name">{(it?.product?.name || 'ITEM').toUpperCase()}</div>
            <div className="r-head">
              <span>{mrp.toFixed(0)}</span>
              <span>{disc.toFixed(0)}</span>
              <span>{rate.toFixed(0)}</span>
              <span>{qty}</span>
              <span>{amt.toFixed(0)}</span>
            </div>
          </div>
        );
      })}

      <div className="r-sep" />
      <div className="r-row">
        <span>Total Qty:</span>
        <span>{totalQty}</span>
      </div>
      <div className="r-row">
        <span>Total Amount (Inc. Tax):</span>
        <span>{toNumber(sale.totalAmount).toFixed(2)}</span>
      </div>
      <div className="r-row">
        <span>Total Due:</span>
        <span>0.00</span>
      </div>
      <div className="r-row">
        <span>Total Saving:</span>
        <span>INR {totalSaving.toFixed(2)}</span>
      </div>

      <div className="r-row">
        <span>Payment:</span>
        <span>{sale.payment?.method || '-'}</span>
      </div>

      <div className="r-sep" />
      <div className="r-center r-gap">Keep the bill for exchange</div>
      <div className="r-center">Thank you for shopping</div>
      <div className="r-center">Shop online @ www.gbsmegamart.com</div>
      <div className="r-sep" />
      <div className="r-center r-small">Powered by mwil.com</div>
    </div>
  );
}

export default function SalesHistoryPage({ token, user, onLogout }: Props) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [sales, setSales] = useState<SaleListItem[]>([]);
  const [selectedSale, setSelectedSale] = useState<SaleDetails | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingSale, setLoadingSale] = useState(false);
  const [error, setError] = useState('');

  const saleIdFromQuery = searchParams.get('saleId') || '';

  const authHeaders: HeadersInit = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    void loadSales();
  }, []);

  useEffect(() => {
    if (!saleIdFromQuery) return;
    void loadSale(saleIdFromQuery);
  }, [saleIdFromQuery]);

  async function loadSales() {
    try {
      setLoadingList(true);
      setError('');
      const res = await fetch(`${apiBase}/sales`, { headers: authHeaders });
      const data = await res.json().catch(() => []);
      if (!res.ok) throw new Error('Failed to load sales');
      const list = Array.isArray(data) ? (data as SaleListItem[]) : [];
      setSales(list);

      if (!saleIdFromQuery && list.length > 0) {
        const firstId = list[0].id;
        setSearchParams({ saleId: firstId });
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load sales');
    } finally {
      setLoadingList(false);
    }
  }

  async function loadSale(id: string) {
    try {
      setLoadingSale(true);
      setError('');
      const res = await fetch(`${apiBase}/sales/${id}`, { headers: authHeaders });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error('Failed to load sale');
      setSelectedSale(data as SaleDetails);
    } catch (e: any) {
      setError(e?.message || 'Failed to load sale');
      setSelectedSale(null);
    } finally {
      setLoadingSale(false);
    }
  }

  function printReceipt() {
    window.print();
  }

  function downloadPdf() {
    // Browser-native way: opens print dialog, user saves as PDF.
    window.print();
  }

  return (
    <div className="page">
      <style>{`
        .history-layout {
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 12px;
          align-items: start;
        }

        .sale-list {
          max-height: 72vh;
          overflow: auto;
          border: 1px solid var(--border, #b6d2ea);
          border-radius: 10px;
          background: rgba(255,255,255,0.35);
        }

        .sale-row {
          width: 100%;
          border: 0;
          border-bottom: 1px solid var(--border, #b6d2ea);
          background: transparent;
          text-align: left;
          padding: 10px 12px;
          cursor: pointer;
        }

        .sale-row.active {
          background: rgba(47, 111, 236, 0.15);
        }

        .thermal-wrap {
          display: grid;
          justify-content: center;
        }

        .thermal-receipt {
          width: 58mm;
          max-width: 58mm;
          background: #fff;
          color: #111;
          padding: 8px 6px;
          margin: 0 auto;
          font-family: "Courier New", monospace;
          font-size: 11px;
          line-height: 1.35;
          border: 1px solid #ddd;
        }

        .r-title { font-size: 18px; font-weight: 700; margin-bottom: 2px; }
        .r-center { text-align: center; }
        .r-small { font-size: 10px; }
        .r-gap { margin-top: 6px; }

        .r-row {
          display: flex;
          justify-content: space-between;
          gap: 8px;
        }

        .r-sep {
          border-top: 1px dashed #333;
          margin: 6px 0;
        }

        .r-head {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr .8fr 1fr;
          gap: 4px;
          text-align: right;
          font-weight: 700;
        }

        .r-item { margin-bottom: 6px; }
        .r-name {
          text-transform: uppercase;
          margin-bottom: 2px;
          word-break: break-word;
        }

        @media (max-width: 980px) {
          .history-layout {
            grid-template-columns: 1fr;
          }

          .sale-list {
            max-height: 250px;
          }
        }

        @media print {
          body * { visibility: hidden !important; }
          #thermal-receipt, #thermal-receipt * { visibility: visible !important; }
          #thermal-receipt {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0;
            width: 58mm;
            max-width: 58mm;
            border: none;
          }
        }
      `}</style>

      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-subtitle">Invoice list and thermal receipt print</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="top-links">
            <Link to="/sales">New Sale</Link>
            <Link to="/sales-history">Sales History</Link>
          </div>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}

      <div className="history-layout" style={{ marginTop: 12 }}>
        <section className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ margin: 0 }}>Invoices</h3>
            <button className="btn-secondary" onClick={() => void loadSales()} disabled={loadingList}>
              {loadingList ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <div className="sale-list">
            {sales.length === 0 ? (
              <div style={{ padding: 12, color: 'var(--muted)' }}>No sales found.</div>
            ) : (
              sales.map((s) => {
                const active = selectedSale?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`sale-row ${active ? 'active' : ''}`}
                    onClick={() => setSearchParams({ saleId: s.id })}
                  >
                    <div style={{ fontWeight: 700 }}>{s.invoiceNo || s.id}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{formatDateTime(s.createdAt)}</div>
                    <div style={{ marginTop: 4 }}>₹{toNumber(s.totalAmount).toFixed(2)}</div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="panel">
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <button type="button" onClick={downloadPdf} disabled={!selectedSale || loadingSale}>
              Download PDF
            </button>
            <button type="button" className="btn-secondary" onClick={printReceipt} disabled={!selectedSale || loadingSale}>
              Print Receipt
            </button>
          </div>

          {loadingSale ? <div>Loading sale...</div> : null}
          {!loadingSale && !selectedSale ? <div style={{ color: 'var(--muted)' }}>Select an invoice from left panel.</div> : null}

          {selectedSale ? (
            <div className="thermal-wrap">
              <Receipt sale={selectedSale} />
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

