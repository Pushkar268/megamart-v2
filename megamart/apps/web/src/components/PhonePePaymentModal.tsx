import { useEffect, useMemo, useState } from "react";
import {
  PHONEPE_VPA,
  STORE_NAME,
  buildPhonePeUpiLink,
  buildQrImageUrl,
  formatINR,
} from "../lib/payments";

type Props = {
  amount: number;
  invoiceId: string;
  customerName: string;
  mobile: string;
  onSuccess: () => void;
  onCancel: () => void;
};

type Status = "pending" | "success";

export function PhonePePaymentModal({
  amount,
  invoiceId,
  customerName,
  mobile,
  onSuccess,
  onCancel,
}: Props) {
  const [status, setStatus] = useState<Status>("pending");
  const [seconds, setSeconds] = useState(0);

  const upiLink = useMemo(() => buildPhonePeUpiLink(amount, invoiceId), [amount, invoiceId]);
  const qrUrl = useMemo(() => buildQrImageUrl(upiLink), [upiLink]);

  useEffect(() => {
    if (status !== "pending") return;
    const tick = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(tick);
  }, [status]);

  function confirmPaid() {
    setStatus("success");
    window.setTimeout(() => onSuccess(), 650);
  }

  return (
    <div className="receipt-modal" role="dialog" aria-modal="true" aria-labelledby="phonepe-title">
      <div className="phonepe-modal">
        <div className="phonepe-banner">
          <div className="phonepe-mark">पे</div>
          <div>
            <h2 id="phonepe-title">PhonePe QR</h2>
            <p>Scan with PhonePe or any UPI app</p>
          </div>
        </div>

        <div className="phonepe-amount">{formatINR(amount)}</div>
        <p className="phonepe-meta">
          {invoiceId}
          {customerName ? ` · ${customerName}` : ""}
          {mobile ? ` · ${mobile}` : ""}
        </p>

        <div className={`phonepe-qr${status === "success" ? " paid" : ""}`}>
          <img src={qrUrl} alt="PhonePe UPI QR code" width={220} height={220} />
          {status === "success" && <div className="phonepe-paid-stamp">Paid</div>}
        </div>

        <p className="phonepe-vpa">
          Pay to <strong>{PHONEPE_VPA}</strong> · {STORE_NAME}
        </p>

        {status === "pending" ? (
          <>
            <div className="phonepe-waiting">
              <span className="phonepe-pulse" aria-hidden />
              Waiting for payment on PhonePe device… {seconds}s
            </div>
            <p className="phonepe-hint">
              When the PhonePe device beeps / shows success, confirm below. Demo mode can also mark paid
              after the customer scans.
            </p>
            <div className="phonepe-actions">
              <button className="btn btn-ghost" type="button" onClick={onCancel}>
                Cancel
              </button>
              <button className="btn btn-primary" type="button" onClick={confirmPaid}>
                Payment received
              </button>
            </div>
          </>
        ) : (
          <div className="phonepe-success">Payment successful — preparing PDF receipt for WhatsApp…</div>
        )}
      </div>
    </div>
  );
}
