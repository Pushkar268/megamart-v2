import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import UserMenu from '../components/UserMenu';
import PhonePePaymentModal from '../components/PhonePePaymentModal';
import {
  createPendingInvoiceId,
  normalizeMobile,
  type ReceiptSnapshot,
} from '../lib/payments';
import { downloadReceiptPdf, printReceiptPdf } from '../lib/receiptPdf';
import { getWhatsAppSettings, sendReceiptViaWhatsApp } from '../lib/whatsapp';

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
  taxPercent?: string | number;
  barcodes?: Array<{ value: string }>;
};

type Customer = {
  id: string;
  name: string;
  mobile: string;
};

type CartItem = {
  product: Product;
  quantity: number;
};

type SaleResponse = {
  id: string;
  totalAmount: string | number;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
const cashboxOpenUrl = import.meta.env.VITE_CASHBOX_OPEN_URL || '';

function toNumber(v: string | number | undefined | null) {
  if (v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function SalesPage({ token, user, onLogout }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  const [paymentType, setPaymentType] = useState<'CASH' | 'ONLINE' | 'OTHERS'>('CASH');
  const [onlineMode, setOnlineMode] = useState<'UPI' | 'CARD'>('UPI');
  const [amountReceived, setAmountReceived] = useState(0);

  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [okMessage, setOkMessage] = useState('');
  const [lastSale, setLastSale] = useState<SaleResponse | null>(null);
  const [receipt, setReceipt] = useState<ReceiptSnapshot | null>(null);
  const [showPhonePe, setShowPhonePe] = useState(false);
  const [pendingInvoiceId, setPendingInvoiceId] = useState('');
  const [whatsappSent, setWhatsappSent] = useState(false);

  const authHeaders: HeadersInit = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    void Promise.all([fetchProducts(), fetchCustomers()]);
  }, []);

  async function fetchProducts() {
    try {
      setError('');
      const res = await fetch(`${apiBase}/products`, { headers: authHeaders });
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load products');
    }
  }

  async function fetchCustomers() {
    try {
      const res = await fetch(`${apiBase}/customers`, { headers: authHeaders });
      const data = await res.json().catch(() => []);
      if (!res.ok) return;
      setCustomers(Array.isArray(data) ? data : []);
    } catch {
      // non-blocking
    }
  }

  async function openCashboxIfConfigured() {
    if (!cashboxOpenUrl) return;
    try {
      await fetch(cashboxOpenUrl, { method: 'POST' });
    } catch {
      // non-blocking
    }
  }

  function addProductToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId: string, quantity: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === productId ? { ...c, quantity } : c))
        .filter((c) => c.quantity > 0),
    );
  }

  async function handleBarcodeAdd() {
    const q = barcodeInput.trim().toLowerCase();
    if (!q) return;
    const match =
      products.find((p) => (p.barcodes || []).some((b) => b.value.toLowerCase() === q)) ||
      products.find((p) => p.sku.toLowerCase() === q) ||
      products.find((p) => p.name.toLowerCase() === q) ||
      products.find((p) => p.name.toLowerCase().includes(q));
    if (!match) {
      setError('Product not found');
      return;
    }
    addProductToCart(match);
    setBarcodeInput('');
    setError('');
  }

  function handleCustomerNameChange(name: string) {
    setCustomerName(name);
    const hit = customers.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
    if (hit?.mobile) setCustomerMobile(hit.mobile);
  }

  const subtotal = useMemo(
    () => cart.reduce((sum, c) => sum + toNumber(c.product.price) * c.quantity, 0),
    [cart],
  );

  const taxAmount = useMemo(
    () =>
      cart.reduce(
        (sum, c) =>
          sum + toNumber(c.product.price) * c.quantity * (toNumber(c.product.taxPercent) / 100),
        0,
      ),
    [cart],
  );

  const grandTotal = useMemo(
    () => Math.max(0, subtotal + taxAmount - toNumber(discountAmount)),
    [subtotal, taxAmount, discountAmount],
  );

  const amountReturn = useMemo(
    () => Math.max(0, toNumber(amountReceived) - grandTotal),
    [amountReceived, grandTotal],
  );

  function buildReceiptFromSale(saleId: string, method: 'CASH' | 'UPI' | 'CARD' | 'OTHERS'): ReceiptSnapshot {
    const mobileDigits = normalizeMobile(customerMobile);
    return {
      invoiceId: saleId,
      customerName: customerName.trim() || 'Walk-in',
      mobile: mobileDigits,
      payMode: paymentType,
      paymentMethod: method,
      subtotal,
      tax: taxAmount,
      discount: toNumber(discountAmount),
      total: Number(grandTotal.toFixed(2)),
      received: paymentType === 'CASH' ? toNumber(amountReceived) || grandTotal : grandTotal,
      change: paymentType === 'CASH' ? amountReturn : 0,
      lines: cart.map((c) => ({
        name: c.product.name,
        qty: c.quantity,
        amount: toNumber(c.product.price) * c.quantity,
      })),
      createdAt: new Date().toISOString(),
    };
  }

  async function createSaleOnServer(method: 'CASH' | 'UPI' | 'CARD' | 'OTHERS') {
    const mobileDigits = customerMobile.replace(/\D/g, '');
    const payload = {
      customerName: customerName.trim() || undefined,
      customerMobile: mobileDigits,
      items: cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
      })),
      discountAmount: toNumber(discountAmount),
      payment: {
        method,
        amount: Number(grandTotal.toFixed(2)),
      },
    };

    const res = await fetch(`${apiBase}/sales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || 'Checkout failed');

    localStorage.setItem(
      `saleCustomer:${data.id}`,
      JSON.stringify({
        name: customerName.trim(),
        mobile: mobileDigits,
      }),
    );

    return data as SaleResponse;
  }

  async function finalizeSale(method: 'CASH' | 'UPI' | 'CARD' | 'OTHERS', autoWhatsApp: boolean) {
    setLoading(true);
    setError('');
    try {
      if (method === 'CASH') await openCashboxIfConfigured();

      const data = await createSaleOnServer(method);
      const snapshot = buildReceiptFromSale(String(data.id), method);

      setLastSale(data);
      setReceipt(snapshot);
      setOkMessage('Sale saved to database successfully');
      setCart([]);
      setAmountReceived(0);
      setWhatsappSent(false);

      if (autoWhatsApp && getWhatsAppSettings().autoSendOnOnlinePayment) {
        const wa = await sendReceiptViaWhatsApp(snapshot, 'sales-online', true);
        setWhatsappSent(wa.ok);
        if (!wa.ok) setError(wa.error);
      }
    } catch (e: any) {
      setError(e?.message || 'Checkout failed');
    } finally {
      setLoading(false);
      setShowPhonePe(false);
      setPendingInvoiceId('');
    }
  }

  async function checkout() {
    setError('');
    setOkMessage('');
    setLastSale(null);
    setReceipt(null);
    setWhatsappSent(false);

    const mobileDigits = customerMobile.replace(/\D/g, '');
    if (!mobileDigits) {
      setError('Customer mobile number is required');
      return;
    }
    if (mobileDigits.length < 10) {
      setError('Enter a valid mobile number');
      return;
    }
    if (cart.length === 0) {
      setError('Cart is empty');
      return;
    }
    if (paymentType === 'CASH' && toNumber(amountReceived) < grandTotal) {
      setError('Amount received cannot be less than total');
      return;
    }

    if (paymentType === 'ONLINE') {
      // PhonePe / UPI QR first; sale is written to DB only after payment confirmation
      setOnlineMode('UPI');
      setPendingInvoiceId(createPendingInvoiceId());
      setShowPhonePe(true);
      return;
    }

    const method = paymentType === 'CASH' ? 'CASH' : 'OTHERS';
    await finalizeSale(method, false);
  }

  async function onPhonePeSuccess() {
    await finalizeSale('UPI', true);
  }

  async function sendWhatsAppPdf() {
    if (!receipt) return;
    const wa = await sendReceiptViaWhatsApp(receipt, 'sales-manual', true);
    if (!wa.ok) {
      setError(wa.error);
      return;
    }
    setWhatsappSent(true);
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">New Sale</h1>
          <p className="page-subtitle">
            DB-backed checkout · Cash/Others print PDF manually · Online uses PhonePe QR then WhatsApp PDF
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="top-links">
            <Link to="/sales">New Sale</Link>
            <Link to="/sales-history">Sales History</Link>
            <Link to="/whatsapp">WhatsApp</Link>
          </div>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {okMessage ? <div className="alert alert-ok">{okMessage}</div> : null}

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Customer</h3>
          <div className="grid">
            <input
              list="customer-name-options"
              placeholder="Customer name (optional)"
              value={customerName}
              onChange={(e) => handleCustomerNameChange(e.target.value)}
            />
            <datalist id="customer-name-options">
              {customers.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>

            <input
              placeholder="Mobile number (required)"
              value={customerMobile}
              onChange={(e) => setCustomerMobile(e.target.value)}
            />
          </div>

          <h3 style={{ marginTop: 20 }}>Scan / Add</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
            <input
              list="scan-add-options"
              placeholder="Scan barcode, SKU, or type product name"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleBarcodeAdd();
                }
              }}
              autoFocus
            />
            <datalist id="scan-add-options">
              {products.map((p) => (
                <option key={`name-${p.id}`} value={p.name} />
              ))}
              {products.map((p) => (
                <option key={`sku-${p.id}`} value={p.sku} />
              ))}
              {products.flatMap((p) =>
                (p.barcodes || []).map((b) => (
                  <option key={`bc-${p.id}-${b.value}`} value={b.value} />
                )),
              )}
            </datalist>
            <button onClick={() => void handleBarcodeAdd()}>Add</button>
          </div>

          <h3 style={{ marginTop: 20 }}>Products (from DB)</h3>
          <div className="card-list" style={{ maxHeight: 360, overflow: 'auto' }}>
            {products.map((p) => (
              <div
                key={p.id}
                className="card-row"
                style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ color: 'var(--muted)' }}>SKU: {p.sku}</div>
                  <div>₹{toNumber(p.price).toFixed(2)}</div>
                </div>
                <button onClick={() => addProductToCart(p)}>Add</button>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Cart</h3>
          <div className="card-list" style={{ maxHeight: 320, overflow: 'auto' }}>
            {cart.length === 0 ? <div style={{ color: 'var(--muted)' }}>No items in cart.</div> : null}
            {cart.map((item) => (
              <div
                key={item.product.id}
                className="card-row"
                style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{item.product.name}</div>
                  <div style={{ color: 'var(--muted)' }}>₹{toNumber(item.product.price).toFixed(2)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button className="btn-secondary" onClick={() => updateQty(item.product.id, item.quantity - 1)}>
                    -
                  </button>
                  <input
                    style={{ width: 56, textAlign: 'center' }}
                    value={item.quantity}
                    onChange={(e) => updateQty(item.product.id, Number(e.target.value || 0))}
                  />
                  <button className="btn-secondary" onClick={() => updateQty(item.product.id, item.quantity + 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16 }} className="grid">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
              <span>Subtotal</span>
              <strong>₹{subtotal.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
              <span>Tax</span>
              <strong>₹{taxAmount.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center' }}>
              <span>Discount</span>
              <input
                style={{ width: 120, justifySelf: 'end' }}
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value || 0))}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
              <span>Total</span>
              <strong>₹{grandTotal.toFixed(2)}</strong>
            </div>

            {paymentType === 'CASH' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center' }}>
                  <span>Amount Received</span>
                  <input
                    style={{ width: 120, justifySelf: 'end' }}
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(Number(e.target.value || 0))}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
                  <span>Amount Return</span>
                  <strong>₹{amountReturn.toFixed(2)}</strong>
                </div>
              </>
            )}
          </div>

          <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
            <select
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value as 'CASH' | 'ONLINE' | 'OTHERS')}
            >
              <option value="CASH">Cash</option>
              <option value="ONLINE">Online (PhonePe QR)</option>
              <option value="OTHERS">Others</option>
            </select>

            {paymentType === 'ONLINE' && (
              <select value={onlineMode} onChange={(e) => setOnlineMode(e.target.value as 'UPI' | 'CARD')}>
                <option value="UPI">UPI / PhonePe</option>
                <option value="CARD">Card</option>
              </select>
            )}

            <p className="pay-hint">
              {paymentType === 'ONLINE'
                ? 'Shows PhonePe QR → on Payment received, sale is saved to DB and PDF opens for WhatsApp.'
                : 'Sale saves to DB first. Use Print PDF manually (WhatsApp optional).'}
            </p>

            <button onClick={() => void checkout()} disabled={loading || cart.length === 0}>
              {loading ? 'Processing...' : paymentType === 'ONLINE' ? 'Pay with PhonePe' : 'Checkout'}
            </button>
          </div>

          {lastSale && receipt ? (
            <div className="panel" style={{ marginTop: 12, padding: 12 }}>
              <div style={{ fontWeight: 700 }}>Sale saved: {lastSale.id}</div>
              <div>Total: ₹{toNumber(lastSale.totalAmount).toFixed(2)}</div>
              <div style={{ color: 'var(--muted)', marginTop: 4 }}>
                {whatsappSent
                  ? 'PDF receipt prepared for WhatsApp.'
                  : 'Use Print PDF / Send PDF on WhatsApp below.'}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {(paymentType === 'CASH' || paymentType === 'OTHERS' || receipt.payMode !== 'ONLINE') && (
                  <button type="button" onClick={() => printReceiptPdf(receipt)}>
                    Print PDF
                  </button>
                )}
                <button type="button" className="btn-secondary" onClick={() => downloadReceiptPdf(receipt)}>
                  Download PDF
                </button>
                <button type="button" className="btn-secondary" onClick={() => void sendWhatsAppPdf()}>
                  {whatsappSent ? 'Resend PDF on WhatsApp' : 'Send PDF on WhatsApp'}
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {showPhonePe && pendingInvoiceId ? (
        <PhonePePaymentModal
          amount={grandTotal}
          invoiceId={pendingInvoiceId}
          customerName={customerName}
          mobile={customerMobile}
          onSuccess={() => void onPhonePeSuccess()}
          onCancel={() => {
            setShowPhonePe(false);
            setPendingInvoiceId('');
          }}
        />
      ) : null}
    </div>
  );
}
