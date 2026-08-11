"use client";

import { useRef } from "react";
import type { Order } from "@/types/pos";

interface Props {
  order: Order;
  onNewOrder: () => void;
}

const METHOD_LABEL: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  wallet: "Wallet",
};

export function Receipt({ order, onNewOrder }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  function handlePrint() {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open("", "_blank", "width=400,height=600");
    if (!win) return;
    win.document.write(`
      <html><head>
        <title>Receipt #${order.id.slice(-6).toUpperCase()}</title>
        <style>
          body { font-family: monospace; font-size: 12px; padding: 16px; margin: 0; }
          .divider { border-top: 1px dashed #000; margin: 8px 0; }
          .row { display: flex; justify-content: space-between; }
          .bold { font-weight: bold; }
          .center { text-align: center; }
          .large { font-size: 16px; }
        </style>
      </head><body>${content}</body></html>
    `);
    win.document.close();
    win.print();
  }

  const dateStr = order.createdAt.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl">
        {/* Screen header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-gray-900">Receipt</h2>
          <button
            onClick={handlePrint}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            🖨 Print
          </button>
        </div>

        {/* Receipt body (also used for print) */}
        <div ref={printRef} className="px-6 py-4 font-mono text-sm space-y-1">
          <p className="text-center font-bold text-base">MEGAMART</p>
          <p className="text-center text-xs text-gray-500">Point of Sale</p>
          <div className="border-t border-dashed border-gray-300 my-2" />

          <p className="text-xs text-gray-500">
            Order #{order.id.slice(-6).toUpperCase()}
          </p>
          <p className="text-xs text-gray-500">{dateStr}</p>
          <p className="text-xs text-gray-500">Cashier: {order.cashierName}</p>

          <div className="border-t border-dashed border-gray-300 my-2" />

          {order.items.map((item) => (
            <div key={item.product.id} className="flex justify-between text-xs">
              <span className="truncate pr-2 max-w-[60%]">
                {item.product.name}
                <span className="text-gray-400"> ×{item.quantity}</span>
              </span>
              <span className="tabular-nums">
                ₹{(item.product.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}

          <div className="border-t border-dashed border-gray-300 my-2" />

          <div className="flex justify-between text-xs text-gray-500">
            <span>Subtotal</span>
            <span>₹{order.subtotal.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-xs text-green-600">
              <span>Discount</span>
              <span>−₹{order.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-xs text-gray-500">
            <span>GST (5%)</span>
            <span>₹{order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-sm mt-1">
            <span>TOTAL</span>
            <span>₹{order.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Paid via</span>
            <span>{METHOD_LABEL[order.paymentMethod]}</span>
          </div>

          <div className="border-t border-dashed border-gray-300 my-3" />
          <p className="text-center text-xs text-gray-400">
            Thank you for shopping at Megamart!
          </p>
        </div>

        <div className="border-t px-6 py-4">
          <button
            onClick={onNewOrder}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-500 transition active:scale-95"
          >
            New Order
          </button>
        </div>
      </div>
    </div>
  );
}
