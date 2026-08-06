/**
 * Client-side WhatsApp helper only (Phase 5).
 * Opens wa.me deeplinks / Web Share — no MegaMart backend WhatsApp API.
 * Do not store message bodies on the server from this module.
 */
import type { ReceiptSnapshot } from './payments';
import { STORE_NAME, buildWhatsAppUrl, formatINR, normalizeMobile } from './payments';
import { createReceiptPdf, downloadReceiptPdf } from './receiptPdf';

export type WhatsAppMessage = {
  id: string;
  to: string;
  customerName: string;
  preview: string;
  fullText: string;
  source: 'sales-online' | 'sales-manual' | 'whatsapp-module';
  invoiceId?: string;
  pdfFilename?: string;
  status: 'sent' | 'queued' | 'failed';
  createdAt: string;
};

export type WhatsAppSettings = {
  storeDisplayName: string;
  defaultGreeting: string;
  autoSendOnOnlinePayment: boolean;
};

const STORAGE_KEY = 'megamart.whatsapp.log';
const SETTINGS_KEY = 'megamart.whatsapp.settings';

const defaultSettings: WhatsAppSettings = {
  storeDisplayName: STORE_NAME,
  defaultGreeting: 'Thank you for shopping with MegaMart!',
  autoSendOnOnlinePayment: true,
};

function readLog(): WhatsAppMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WhatsAppMessage[]) : [];
  } catch {
    return [];
  }
}

function writeLog(messages: WhatsAppMessage[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(0, 100)));
}

export function getWhatsAppSettings(): WhatsAppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...defaultSettings, ...(JSON.parse(raw) as WhatsAppSettings) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveWhatsAppSettings(settings: WhatsAppSettings) {
  const next: WhatsAppSettings = {
    storeDisplayName: settings.storeDisplayName.trim().slice(0, 80) || defaultSettings.storeDisplayName,
    defaultGreeting: settings.defaultGreeting.trim().slice(0, 280) || defaultSettings.defaultGreeting,
    autoSendOnOnlinePayment: !!settings.autoSendOnOnlinePayment,
  };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
}

export function listWhatsAppMessages() {
  return readLog();
}

export function logWhatsAppMessage(
  message: Omit<WhatsAppMessage, 'id' | 'createdAt' | 'status'> & { status?: WhatsAppMessage['status'] },
) {
  const entry: WhatsAppMessage = {
    id: `wa-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: message.status ?? 'sent',
    ...message,
  };
  writeLog([entry, ...readLog()]);
  return entry;
}

export function buildReceiptPdfWhatsAppText(receipt: ReceiptSnapshot, pdfFilename: string) {
  return [
    `*${STORE_NAME} PDF Receipt*`,
    `Invoice: ${receipt.invoiceId}`,
    `Amount: ${formatINR(receipt.total)}`,
    `Paid via: ${receipt.paymentMethod}`,
    '',
    `Please find your receipt PDF: ${pdfFilename}`,
    '(Attach the downloaded PDF in this chat if it was not shared automatically.)',
    '',
    getWhatsAppSettings().defaultGreeting,
  ].join('\n');
}

export function sendWhatsAppText(opts: {
  mobile: string;
  customerName?: string;
  text: string;
  source: WhatsAppMessage['source'];
  invoiceId?: string;
  pdfFilename?: string;
  openWindow?: boolean;
}) {
  const digits = normalizeMobile(opts.mobile);
  if (digits.length < 10) return { ok: false as const, error: 'Enter a valid 10-digit mobile number.' };

  const url = buildWhatsAppUrl(digits, opts.text);
  if (opts.openWindow !== false) window.open(url, '_blank', 'noopener,noreferrer');

  const entry = logWhatsAppMessage({
    to: digits,
    customerName: opts.customerName?.trim() || 'Customer',
    preview: opts.text.slice(0, 120),
    fullText: opts.text,
    source: opts.source,
    invoiceId: opts.invoiceId,
    pdfFilename: opts.pdfFilename,
  });

  return { ok: true as const, url, entry };
}

async function sharePdfIfPossible(file: File, text: string) {
  const payload = { files: [file], title: file.name, text };
  if (!navigator.share || !navigator.canShare?.(payload)) return false;
  try {
    await navigator.share(payload);
    return true;
  } catch {
    return false;
  }
}

export async function sendReceiptViaWhatsApp(
  receipt: ReceiptSnapshot,
  source: WhatsAppMessage['source'] = 'sales-manual',
  openWindow = true,
) {
  const digits = normalizeMobile(receipt.mobile);
  if (digits.length < 10) return { ok: false as const, error: 'Enter a valid 10-digit mobile number.' };

  const { file, filename } = createReceiptPdf(receipt);
  const text = buildReceiptPdfWhatsAppText(receipt, filename);
  const shared = await sharePdfIfPossible(file, text);

  if (!shared) {
    downloadReceiptPdf(receipt);
    if (openWindow) window.open(buildWhatsAppUrl(digits, text), '_blank', 'noopener,noreferrer');
  }

  const entry = logWhatsAppMessage({
    to: digits,
    customerName: receipt.customerName,
    preview: `PDF ${filename} · ${formatINR(receipt.total)}`,
    fullText: text,
    source,
    invoiceId: receipt.invoiceId,
    pdfFilename: filename,
  });

  return { ok: true as const, entry, filename, shared };
}
