export type PayModeLabel = 'CASH' | 'ONLINE' | 'OTHERS';

export type ReceiptSnapshot = {
  invoiceId: string;
  customerName: string;
  mobile: string;
  payMode: PayModeLabel;
  paymentMethod: 'CASH' | 'UPI' | 'CARD' | 'OTHERS';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  received: number;
  change: number;
  lines: Array<{ name: string; qty: number; amount: number }>;
  createdAt: string;
};

/** Replace with your PhonePe business VPA when going live. */
export const PHONEPE_VPA = import.meta.env.VITE_PHONEPE_VPA || 'megamart@ybl';
export const STORE_NAME = 'MegaMart';

export function normalizeMobile(mobile: string) {
  const digits = mobile.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

export function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

export function buildPhonePeUpiLink(amount: number, invoiceId: string) {
  const params = new URLSearchParams({
    pa: PHONEPE_VPA,
    pn: STORE_NAME,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `MegaMart ${invoiceId}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function buildQrImageUrl(data: string, size = 240) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

export function buildWhatsAppUrl(mobile: string, text: string) {
  const digits = normalizeMobile(mobile);
  const phone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function createPendingInvoiceId() {
  return `INV-${Date.now().toString().slice(-8)}`;
}
