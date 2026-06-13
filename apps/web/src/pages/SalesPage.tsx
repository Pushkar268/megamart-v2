import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

function normalizeMobileForWhatsApp(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export default function SalesPage({ token, user, onLogout }: Props) {
  const navigate = useNavigate();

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
  const [whatsappUrl, setWhatsappUrl] = useState('');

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
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId: string, qty: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === productId ? { ...c, quantity: Math.max(0, qty) } : c))
        .filter((c) => c.quantity > 0),
    );
  }

  function handleCustomerNameChange(value: string) {
    setCustomerName(value);
    const match = customers.find((c) => c.name.toLowerCase() === value.trim().toLowerCase());
    if (match) setCustomerMobile(match.mobile || '');
  }

  async function handleBarcodeAdd() {
    const query = barcodeInput.trim();
    if (!query) return;

    try {
      setError('');

      const barcodeRes = await fetch(`${apiBase}/products/barcodes/${encodeURIComponent(query)}`, {
        headers: authHeaders,
      });

      if (barcodeRes.ok) {
        const product = await barcodeRes.json();
        addProductToCart(product);
        setBarcodeInput('');
        setOkMessage(`Added: ${product.name}`);
        setTimeout(() => setOkMessage(''), 1200);
        return;
      }

      const q = query.toLowerCase();
      const exact = products.find((p) => p.name.toLowerCase() === q || p.sku.toLowerCase() === q);
      const partial = products.find(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
      );
      const product = exact || partial;

      if (!product) throw new Error('Product not found by barcode or name');

      addProductToCart(product);
      setBarcodeInput('');
      setOkMessage(`Added: ${product.name}`);
      setTimeout(() => setOkMessage(''), 1200);
    } catch (e: any) {
      setError(e?.message || 'Failed to add item');
    }
  }

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const price = toNumber(item.product.price);
        return sum + price * item.quantity;
      }, 0),
    [cart],
  );

  const taxAmount = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const price = toNumber(item.product.price);
        const tax = toNumber(item.product.taxPercent);
        return sum + (price * item.quantity * tax) / 100;
      }, 0),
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

  async function checkout() {
    setError('');
    setOkMessage('');
    setLastSale(null);
    setWhatsappUrl('');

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

    try {
      setLoading(true);

      if (paymentType === 'CASH') {
        await openCashboxIfConfigured();
      }

      const finalMethod: 'CASH' | 'UPI' | 'CARD' | 'OTHERS' =
        paymentType === 'CASH'
          ? 'CASH'
          : paymentType === 'ONLINE'
          ? onlineMode
          : 'OTHERS';

      const payload = {
        customerName: customerName.trim() || undefined,
        customerMobile: mobileDigits,
        items: cart.map((c) => ({
          productId: c.product.id,
          quantity: c.quantity,
        })),
        discountAmount: toNumber(discountAmount),
        payment: {
          method: finalMethod,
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

      setLastSale(data);
      setOkMessage('Sale created successfully');
      setCart([]);
      setAmountReceived(0);

      localStorage.setItem(
        `saleCustomer:${data.id}`,
        JSON.stringify({
          name: customerName.trim(),
          mobile: mobileDigits,
        }),
      );

      const receiptUrl = `${window.location.origin}/sales-history?saleId=${data.id}`;
      const waNumber = normalizeMobileForWhatsApp(mobileDigits);
      const waText = encodeURIComponent(
        `Thank you for shopping at Megamart.${customerName ? `\nCustomer: ${customerName}` : ''}\nInvoice: ${receiptUrl}\nAmount: ₹${Number(data.totalAmount ?? grandTotal).toFixed(2)}`,
      );
      setWhatsappUrl(`https://wa.me/${waNumber}?text=${waText}`);

      navigate(`/sales-history?saleId=${data.id}`);
    } catch (e: any) {
      setError(e?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">New Sale</h1>
          <p className="page-subtitle">Barcode-first checkout with customer capture</p>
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

          <h3 style={{ marginTop: 20 }}>Products</h3>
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
              <option value="ONLINE">Online</option>
              <option value="OTHERS">Others</option>
            </select>

            {paymentType === 'ONLINE' && (
              <select
                value={onlineMode}
                onChange={(e) => setOnlineMode(e.target.value as 'UPI' | 'CARD')}
              >
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
              </select>
            )}

            <button onClick={() => void checkout()} disabled={loading || cart.length === 0}>
              {loading ? 'Processing...' : 'Checkout'}
            </button>
          </div>

          {lastSale ? (
            <div className="panel" style={{ marginTop: 12, padding: 12 }}>
              <div style={{ fontWeight: 700 }}>Sale: {lastSale.id}</div>
              <div>Total: ₹{toNumber(lastSale.totalAmount).toFixed(2)}</div>
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 8 }}>
                  <button type="button" className="btn-secondary">Send Invoice via WhatsApp</button>
                </a>
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

