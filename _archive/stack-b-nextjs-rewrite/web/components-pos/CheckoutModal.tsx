"use client";

import { useState } from "react";
import type { PaymentMethod, CartItem } from "@/types/pos";

const PAYMENT_OPTIONS: { method: PaymentMethod; label: string; icon: string }[] = [
  { method: "cash",   label: "Cash",   icon: "💵" },
  { method: "card",   label: "Card",   icon: "💳" },
  { method: "upi",    label: "UPI",    icon: "📱" },
  { method: "wallet", label: "Wallet", icon: "👜" },
];

interface Props {
  items: CartItem[];
  subtotal: number;
  discountAmt: number;
  tax: number;
  total: number;
  onConfirm: (method: PaymentMethod) => Promise<void>;
  onClose: () => void;
}

export function CheckoutModal({
  items,
  subtotal,
  discountAmt,
  tax,
  total,
  onConfirm,
  onClose,
}: Props) {
  const [selected, setSelected] = useState<PaymentMethod>("cash");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      await onConfirm(selected);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Payment failed. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold text-gray-900">Payment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Order summary */}
          <div className="rounded-xl bg-gray-50 px-4 py-3 space-y-1.5 text-sm">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-gray-600">
                <span className="truncate pr-4">{item.product.name} ×{item.quantity}</span>
                <span className="tabular-nums">₹{(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-1.5 space-y-1">
              {discountAmt > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>−₹{discountAmt.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>GST</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Payment method</p>
            <div className="grid grid-cols-4 gap-2">
              {PAYMENT_OPTIONS.map(({ method, label, icon }) => (
                <button
                  key={method}
                  onClick={() => setSelected(method)}
                  className={[
                    "flex flex-col items-center gap-1 rounded-xl border py-3 text-xs font-medium transition",
                    selected === method
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50",
                  ].join(" ")}
                >
                  <span className="text-2xl">{icon}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}

          {/* Confirm */}
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="w-full rounded-xl bg-green-600 py-3.5 text-sm font-bold text-white shadow hover:bg-green-500 disabled:opacity-60 transition active:scale-95"
          >
            {loading ? "Processing…" : `Confirm Payment · ₹${total.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
