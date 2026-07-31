export type PayMode = "Cash" | "Online" | "Others";

export type ReceiptSnapshot = {
  invoiceId: string;
  customerName: string;
  mobile: string;
  payMode: PayMode;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  received: number;
  change: number;
  lines: Array<{ name: string; qty: number; amount: number }>;
  createdAt: string;
};

/** Merchant UPI VPA — replace with your PhonePe business VPA when going live. */
export const PHONEPE_VPA = "megamart@ybl";
export const STORE_NAME = "MegaMart";

export function normalizeMobile(mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits;
}

export function buildPhonePeUpiLink(amount: number, invoiceId: string) {
  const params = new URLSearchParams({
    pa: PHONEPE_VPA,
    pn: STORE_NAME,
    am: amount.toFixed(2),
    cu: "INR",
    tn: `MegaMart ${invoiceId}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function buildQrImageUrl(data: string, size = 240) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

export function buildReceiptWhatsAppText(receipt: ReceiptSnapshot) {
  const lines = receipt.lines
    .map((l) => `• ${l.name} x${l.qty} — ${formatINR(l.amount)}`)
    .join("\n");

  return [
    `*${STORE_NAME} Receipt*`,
    `Invoice: ${receipt.invoiceId}`,
    `Date: ${new Date(receipt.createdAt).toLocaleString("en-IN")}`,
    receipt.customerName ? `Customer: ${receipt.customerName}` : null,
    "",
    lines,
    "",
    `Subtotal: ${formatINR(receipt.subtotal)}`,
    `Tax: ${formatINR(receipt.tax)}`,
    `Discount: −${formatINR(receipt.discount)}`,
    `*Total: ${formatINR(receipt.total)}*`,
    `Paid via: ${receipt.payMode === "Online" ? "PhonePe / Online" : receipt.payMode}`,
    "",
    "Thank you for shopping with MegaMart!",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function buildWhatsAppUrl(mobile: string, text: string) {
  const digits = normalizeMobile(mobile);
  const phone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function openWhatsAppReceipt(receipt: ReceiptSnapshot) {
  const digits = normalizeMobile(receipt.mobile);
  if (digits.length < 10) return null;
  const url = buildWhatsAppUrl(digits, buildReceiptWhatsAppText(receipt));
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}

export function createInvoiceId() {
  return `INV-${Date.now().toString().slice(-8)}`;
}
