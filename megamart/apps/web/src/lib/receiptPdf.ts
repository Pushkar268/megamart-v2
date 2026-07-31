import { jsPDF } from "jspdf";
import { STORE_NAME, formatINR, type ReceiptSnapshot } from "./payments";

export function buildReceiptPdfFilename(receipt: ReceiptSnapshot) {
  return `MegaMart-${receipt.invoiceId}.pdf`;
}

export function createReceiptPdf(receipt: ReceiptSnapshot) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = 22;
  const usable = pageWidth - margin * 2;

  const ensureSpace = (need = 10) => {
    if (y + need > doc.internal.pageSize.getHeight() - 18) {
      doc.addPage();
      y = 22;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(STORE_NAME, pageWidth / 2, y, { align: "center" });
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Store #01  ·  GSTIN 27AABCU9603R1ZM", pageWidth / 2, y, { align: "center" });
  y += 8;

  doc.setDrawColor(180);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFontSize(11);
  doc.text(`Invoice: ${receipt.invoiceId}`, margin, y);
  y += 6;
  doc.text(`Date: ${new Date(receipt.createdAt).toLocaleString("en-IN")}`, margin, y);
  y += 6;
  doc.text(`Customer: ${receipt.customerName}`, margin, y);
  y += 6;
  if (receipt.mobile) {
    doc.text(`Mobile: ${receipt.mobile}`, margin, y);
    y += 6;
  }

  y += 2;
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont("helvetica", "bold");
  doc.text("Item", margin, y);
  doc.text("Qty", margin + usable * 0.62, y);
  doc.text("Amount", pageWidth - margin, y, { align: "right" });
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  receipt.lines.forEach((item) => {
    ensureSpace(12);
    const nameLines = doc.splitTextToSize(item.name, usable * 0.58);
    doc.text(nameLines, margin, y);
    doc.text(String(item.qty), margin + usable * 0.62, y);
    doc.text(formatINR(item.amount), pageWidth - margin, y, { align: "right" });
    y += Math.max(nameLines.length * 5, 7);
  });

  y += 2;
  ensureSpace(40);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  const summary = (label: string, value: string, bold = false) => {
    ensureSpace(8);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 13 : 11);
    doc.text(label, margin, y);
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += bold ? 8 : 6;
  };

  summary("Subtotal", formatINR(receipt.subtotal));
  summary("Tax", formatINR(receipt.tax));
  summary("Discount", `-${formatINR(receipt.discount)}`);
  summary("TOTAL", formatINR(receipt.total), true);
  summary(
    `Paid (${receipt.payMode === "Online" ? "PhonePe" : receipt.payMode})`,
    formatINR(receipt.received),
  );
  if (receipt.payMode === "Cash") {
    summary("Return", formatINR(receipt.change));
  }

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Thank you for shopping with MegaMart!", pageWidth / 2, y, { align: "center" });

  const blob = doc.output("blob");
  const filename = buildReceiptPdfFilename(receipt);
  const file = new File([blob], filename, { type: "application/pdf" });

  return { doc, blob, file, filename };
}

export function downloadReceiptPdf(receipt: ReceiptSnapshot) {
  const { doc, filename } = createReceiptPdf(receipt);
  doc.save(filename);
  return filename;
}

export function printReceiptPdf(receipt: ReceiptSnapshot) {
  const { doc } = createReceiptPdf(receipt);
  doc.autoPrint();
  const url = doc.output("bloburl");
  window.open(String(url), "_blank", "noopener,noreferrer");
  return url;
}
