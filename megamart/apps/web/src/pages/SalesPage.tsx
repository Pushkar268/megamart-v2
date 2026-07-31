import { FormEvent, useMemo, useState } from "react";
import { PhonePePaymentModal } from "../components/PhonePePaymentModal";
import { customers, products, type Product } from "../data/mock";
import {
  type PayMode,
  type ReceiptSnapshot,
  createInvoiceId,
  formatINR,
  normalizeMobile,
} from "../lib/payments";
import { getWhatsAppSettings, sendReceiptViaWhatsApp } from "../lib/whatsapp";
import { downloadReceiptPdf, printReceiptPdf } from "../lib/receiptPdf";

type CartLine = {
  product: Product;
  qty: number;
};

export function SalesPage() {
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [payMode, setPayMode] = useState<PayMode>("Cash");
  const [received, setReceived] = useState("");
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState("");
  const [showPhonePe, setShowPhonePe] = useState(false);
  const [pendingInvoiceId, setPendingInvoiceId] = useState("");
  const [receipt, setReceipt] = useState<ReceiptSnapshot | null>(null);
  const [whatsappSent, setWhatsappSent] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.sku.toLowerCase().includes(q),
    );
  }, [query]);

  const customerHits = useMemo(() => {
    const q = mobile.trim();
    if (q.length < 3) return [];
    return customers.filter(
      (c) => c.mobile.includes(q) || c.name.toLowerCase().includes(q.toLowerCase()),
    );
  }, [mobile]);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const tax = cart.reduce(
    (sum, line) => sum + line.product.price * line.qty * (line.product.tax / 100),
    0,
  );
  const total = Math.max(subtotal + tax - discount, 0);
  const receivedNum = Number(received) || 0;
  const change = Math.max(receivedNum - total, 0);
  const isManualReceipt = payMode === "Cash" || payMode === "Others";

  function addProduct(product: Product) {
    setCart((prev) => {
      const existing = prev.find((line) => line.product.id === product.id);
      if (existing) {
        return prev.map((line) =>
          line.product.id === product.id ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setQuery("");
  }

  function onScan(event: FormEvent) {
    event.preventDefault();
    const match =
      products.find((p) => p.barcode === query.trim()) ||
      products.find((p) => p.name.toLowerCase() === query.trim().toLowerCase()) ||
      suggestions[0];
    if (match) addProduct(match);
  }

  function setQty(id: string, qty: number) {
    setCart((prev) =>
      prev
        .map((line) => (line.product.id === id ? { ...line, qty } : line))
        .filter((line) => line.qty > 0),
    );
  }

  function buildReceiptSnapshot(invoiceId: string): ReceiptSnapshot {
    return {
      invoiceId,
      customerName: customerName.trim() || "Walk-in",
      mobile: normalizeMobile(mobile),
      payMode,
      subtotal,
      tax,
      discount,
      total,
      received: payMode === "Cash" ? receivedNum || total : total,
      change: payMode === "Cash" ? change : 0,
      lines: cart.map((line) => ({
        name: line.product.name,
        qty: line.qty,
        amount: line.product.price * line.qty,
      })),
      createdAt: new Date().toISOString(),
    };
  }

  function checkout() {
    setError("");
    if (!cart.length) return;

    if (payMode === "Cash" && receivedNum < total) {
      setError("Amount received cannot be less than total.");
      return;
    }

    if (payMode === "Online") {
      const digits = normalizeMobile(mobile);
      if (digits.length < 10) {
        setError("Customer mobile is required for online payment & WhatsApp receipt.");
        return;
      }
      setPendingInvoiceId(createInvoiceId());
      setShowPhonePe(true);
      return;
    }

    // Cash & Others → show receipt; print is manual
    setWhatsappSent(false);
    setReceipt(buildReceiptSnapshot(createInvoiceId()));
  }

  async function onPhonePeSuccess() {
    const snapshot = buildReceiptSnapshot(pendingInvoiceId || createInvoiceId());
    setShowPhonePe(false);
    setPendingInvoiceId("");
    setReceipt(snapshot);
    const settings = getWhatsAppSettings();
    if (settings.autoSendOnOnlinePayment) {
      const result = await sendReceiptViaWhatsApp(snapshot, "sales-online", true);
      setWhatsappSent(result.ok);
      if (!result.ok) setError(result.error);
    } else {
      setWhatsappSent(false);
    }
  }

  function closeReceipt() {
    setReceipt(null);
    setCart([]);
    setReceived("");
    setDiscount(0);
    setWhatsappSent(false);
    setError("");
  }

  async function sendWhatsAppAgain() {
    if (!receipt) return;
    const result = await sendReceiptViaWhatsApp(receipt, "sales-manual", true);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setWhatsappSent(true);
  }

  return (
    <>
      <div className="pos">
        <section className="panel panel-pad">
          <form className="pos-scan" onSubmit={onScan}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Scan barcode or search product name / SKU"
            />
            <button className="btn btn-primary" type="submit">
              Add
            </button>
          </form>

          <div className="suggestions">
            {suggestions.map((p) => (
              <button key={p.id} className="chip" type="button" onClick={() => addProduct(p)}>
                {p.name} · {formatINR(p.price)}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Rate</th>
                  <th>Tax %</th>
                  <th>Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty">Cart is empty — scan or pick a product to start billing.</div>
                    </td>
                  </tr>
                ) : (
                  cart.map((line) => (
                    <tr key={line.product.id} className="cart-line">
                      <td>
                        <strong>{line.product.name}</strong>
                        <div style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                          {line.product.barcode}
                        </div>
                      </td>
                      <td>
                        <div className="qty-ctrl">
                          <button type="button" onClick={() => setQty(line.product.id, line.qty - 1)}>
                            −
                          </button>
                          <span>{line.qty}</span>
                          <button type="button" onClick={() => setQty(line.product.id, line.qty + 1)}>
                            +
                          </button>
                        </div>
                      </td>
                      <td>{formatINR(line.product.price)}</td>
                      <td>{line.product.tax}%</td>
                      <td>{formatINR(line.product.price * line.qty)}</td>
                      <td>
                        <button
                          className="btn btn-danger"
                          type="button"
                          onClick={() => setQty(line.product.id, 0)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="panel panel-pad checkout">
          <h2 className="section-title">Checkout</h2>

          <div className="field">
            <label htmlFor="customer">Customer name</label>
            <input
              id="customer"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Walk-in customer"
            />
          </div>

          <div className="field">
            <label htmlFor="mobile">
              Mobile number{payMode === "Online" ? " (required for WhatsApp)" : ""}
            </label>
            <input
              id="mobile"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile"
            />
          </div>

          {customerHits.length > 0 && (
            <div className="suggestions">
              {customerHits.map((c) => (
                <button
                  key={c.id}
                  className="chip"
                  type="button"
                  onClick={() => {
                    setCustomerName(c.name);
                    setMobile(c.mobile);
                  }}
                >
                  {c.name} {c.mobile ? `· ${c.mobile}` : ""}
                </button>
              ))}
            </div>
          )}

          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--muted)" }}>
              Payment mode
            </label>
            <div className="pay-modes" style={{ marginTop: "0.4rem" }}>
              {(["Cash", "Online", "Others"] as PayMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`pay-mode${payMode === mode ? " active" : ""}`}
                  onClick={() => {
                    setPayMode(mode);
                    setError("");
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
            <p className="pay-hint">
              {payMode === "Online"
                ? "Opens PhonePe QR — PDF receipt is prepared and WhatsApp opens after payment success."
                : "Receipt opens after checkout — Print PDF manually when ready."}
            </p>
          </div>

          <div className="field">
            <label htmlFor="discount">Discount (₹)</label>
            <input
              id="discount"
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value) || 0)}
            />
          </div>

          {payMode === "Cash" && (
            <>
              <div className="field">
                <label htmlFor="received">Amount received</label>
                <input
                  id="received"
                  type="number"
                  min={0}
                  value={received}
                  onChange={(e) => setReceived(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="totals-row">
                <span>Amount return</span>
                <strong>{formatINR(change)}</strong>
              </div>
            </>
          )}

          <div className="totals">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="totals-row">
              <span>Tax</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="totals-row">
              <span>Discount</span>
              <span>−{formatINR(discount)}</span>
            </div>
            <div className="totals-row grand">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          {error ? <div className="form-error">{error}</div> : null}

          <button className="btn btn-primary" type="button" onClick={checkout} disabled={!cart.length}>
            {payMode === "Online" ? "Pay with PhonePe" : "Checkout"}
          </button>
        </aside>
      </div>

      {showPhonePe && pendingInvoiceId && (
        <PhonePePaymentModal
          amount={total}
          invoiceId={pendingInvoiceId}
          customerName={customerName}
          mobile={mobile}
          onSuccess={onPhonePeSuccess}
          onCancel={() => {
            setShowPhonePe(false);
            setPendingInvoiceId("");
          }}
        />
      )}

      {receipt && (
        <div className="receipt-modal" role="dialog" aria-modal="true">
          <div className="receipt">
            <h2>MegaMart</h2>
            <p className="muted">Store #01 · GSTIN 27AABCU9603R1ZM</p>
            <p className="muted">{receipt.invoiceId}</p>
            <p className="muted">{new Date(receipt.createdAt).toLocaleString("en-IN")}</p>
            <hr />
            <p className="muted">
              {receipt.customerName}
              {receipt.mobile ? ` · ${receipt.mobile}` : ""}
            </p>
            <hr />
            {receipt.lines.map((line) => (
              <div className="receipt-line" key={`${line.name}-${line.qty}`}>
                <span>
                  {line.name} × {line.qty}
                </span>
                <span>{formatINR(line.amount)}</span>
              </div>
            ))}
            <hr />
            <div className="receipt-line">
              <span>Tax</span>
              <span>{formatINR(receipt.tax)}</span>
            </div>
            <div className="receipt-line">
              <span>Discount</span>
              <span>−{formatINR(receipt.discount)}</span>
            </div>
            <div className="receipt-line">
              <strong>Total</strong>
              <strong>{formatINR(receipt.total)}</strong>
            </div>
            <div className="receipt-line">
              <span>Paid via {receipt.payMode === "Online" ? "PhonePe" : receipt.payMode}</span>
              <span>{formatINR(receipt.received)}</span>
            </div>
            {receipt.payMode === "Cash" && (
              <div className="receipt-line">
                <span>Return</span>
                <span>{formatINR(receipt.change)}</span>
              </div>
            )}
            <hr />
            <p className="muted">
              {receipt.payMode === "Online" && whatsappSent
                ? "PDF receipt downloaded / shared — attach in WhatsApp if needed."
                : "PDF receipt available for print or WhatsApp."}
            </p>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", flexWrap: "wrap" }}>
              {isManualReceipt && (
                <button className="btn btn-primary" type="button" onClick={() => printReceiptPdf(receipt)}>
                  Print PDF
                </button>
              )}
              <button className="btn btn-ghost" type="button" onClick={() => downloadReceiptPdf(receipt)}>
                Download PDF
              </button>
              {receipt.mobile && (
                <button className="btn btn-ghost" type="button" onClick={() => void sendWhatsAppAgain()}>
                  {whatsappSent ? "Resend PDF on WhatsApp" : "Send PDF on WhatsApp"}
                </button>
              )}
              <button
                className={`btn ${isManualReceipt ? "btn-ghost" : "btn-primary"}`}
                type="button"
                onClick={closeReceipt}
                style={{ flex: 1 }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
