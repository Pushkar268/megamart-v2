import type { ReceiptSnapshot } from "./payments";
import { buildWhatsAppUrl, formatINR, normalizeMobile, STORE_NAME } from "./payments";
import { createReceiptPdf, downloadReceiptPdf } from "./receiptPdf";

export type WhatsAppMessageStatus = "sent" | "queued" | "failed";

export type WhatsAppMessage = {
  id: string;
  to: string;
  customerName: string;
  preview: string;
  fullText: string;
  source: "sales-online" | "sales-manual" | "whatsapp-module";
  invoiceId?: string;
  pdfFilename?: string;
  status: WhatsAppMessageStatus;
  createdAt: string;
};

export type WhatsAppSettings = {
  storeDisplayName: string;
  defaultGreeting: string;
  autoSendOnOnlinePayment: boolean;
};

const STORAGE_KEY = "megamart.whatsapp.log";
const SETTINGS_KEY = "megamart.whatsapp.settings";

const defaultSettings: WhatsAppSettings = {
  storeDisplayName: "MegaMart",
  defaultGreeting: "Thank you for shopping with MegaMart!",
  autoSendOnOnlinePayment: true,
};

function readLog(): WhatsAppMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as WhatsAppMessage[];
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
    if (!raw) return { ...defaultSettings };
    return { ...defaultSettings, ...(JSON.parse(raw) as WhatsAppSettings) };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveWhatsAppSettings(settings: WhatsAppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function listWhatsAppMessages(): WhatsAppMessage[] {
  return readLog();
}

export function logWhatsAppMessage(
  message: Omit<WhatsAppMessage, "id" | "createdAt" | "status"> & {
    status?: WhatsAppMessageStatus;
  },
) {
  const entry: WhatsAppMessage = {
    id: `wa-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: message.status ?? "sent",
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
    `Paid via: ${receipt.payMode === "Online" ? "PhonePe / Online" : receipt.payMode}`,
    "",
    `Please find your receipt PDF: ${pdfFilename}`,
    "(Attach the downloaded PDF in this chat if it was not shared automatically.)",
    "",
    getWhatsAppSettings().defaultGreeting,
  ].join("\n");
}

export function sendWhatsAppText(opts: {
  mobile: string;
  customerName?: string;
  text: string;
  source: WhatsAppMessage["source"];
  invoiceId?: string;
  pdfFilename?: string;
  openWindow?: boolean;
}) {
  const digits = normalizeMobile(opts.mobile);
  if (digits.length < 10) {
    return { ok: false as const, error: "Enter a valid 10-digit mobile number." };
  }

  const url = buildWhatsAppUrl(digits, opts.text);
  if (opts.openWindow !== false) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const entry = logWhatsAppMessage({
    to: digits,
    customerName: opts.customerName?.trim() || "Customer",
    preview: opts.text.slice(0, 120),
    fullText: opts.text,
    source: opts.source,
    invoiceId: opts.invoiceId,
    pdfFilename: opts.pdfFilename,
    status: "sent",
  });

  return { ok: true as const, url, entry };
}

async function sharePdfIfPossible(file: File, text: string) {
  const payload = { files: [file], title: file.name, text };
  if (!navigator.share || !navigator.canShare?.(payload)) {
    return false;
  }
  try {
    await navigator.share(payload);
    return true;
  } catch {
    return false;
  }
}

/** Generate PDF receipt, try native share to WhatsApp, else download PDF + open chat. */
export async function sendReceiptViaWhatsApp(
  receipt: ReceiptSnapshot,
  source: WhatsAppMessage["source"] = "sales-manual",
  openWindow = true,
) {
  const digits = normalizeMobile(receipt.mobile);
  if (digits.length < 10) {
    return { ok: false as const, error: "Enter a valid 10-digit mobile number." };
  }

  const { file, filename } = createReceiptPdf(receipt);
  const text = buildReceiptPdfWhatsAppText(receipt, filename);
  const shared = await sharePdfIfPossible(file, text);

  // Desktop / unsupported share: download PDF, then open WhatsApp chat to attach it.
  if (!shared) {
    downloadReceiptPdf(receipt);
    if (openWindow) {
      window.open(buildWhatsAppUrl(digits, text), "_blank", "noopener,noreferrer");
    }
  }

  const entry = logWhatsAppMessage({
    to: digits,
    customerName: receipt.customerName,
    preview: `PDF ${filename} · ${formatINR(receipt.total)}`,
    fullText: text,
    source,
    invoiceId: receipt.invoiceId,
    pdfFilename: filename,
    status: "sent",
  });

  return {
    ok: true as const,
    entry,
    filename,
    shared,
    mode: shared ? ("share" as const) : ("download-and-chat" as const),
  };
}
