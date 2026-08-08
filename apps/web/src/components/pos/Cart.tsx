"use client";

import type { CartItem as CartItemType } from "@/types/pos";
import { CartItem } from "./CartItem";

interface Props {
  items: CartItemType[];
  subtotal: number;
  discountPct: number;
  discountAmt: number;
  tax: number;
  total: number;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onSetDiscount: (pct: number) => void;
  onCheckout: () => void;
  onClear: () => void;
}

export function Cart({
  items,
  subtotal,
  discountPct,
  discountAmt,
  tax,
  total,
  onUpdateQty,
  onRemove,
  onSetDiscount,
  onCheckout,
  onClear,
}: Props) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="font-semibold text-gray-800">
          Order{" "}
          <span className="ml-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
            {items.reduce((n, i) => n + i.quantity, 0)}
          </span>
        </h2>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-red-400 hover:text-red-600"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6h13M10 19a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
            </svg>
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs">Tap a product to add it</p>
          </div>
        ) : (
          items.map((item) => (
            <CartItem
              key={item.product.id}
              item={item}
              onUpdateQty={onUpdateQty}
              onRemove={onRemove}
            />
          ))
        )}
      </div>

      {/* Totals + checkout */}
      {items.length > 0 && (
        <div className="border-t border-gray-200 px-4 py-4 space-y-3">
          {/* Discount */}
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm text-gray-600">Discount %</label>
            <div className="flex items-center gap-1">
              {[0, 5, 10, 15].map((pct) => (
                <button
                  key={pct}
                  onClick={() => onSetDiscount(pct)}
                  className={[
                    "rounded-md px-2 py-0.5 text-xs font-medium transition",
                    discountPct === pct
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200",
                  ].join(" ")}
                >
                  {pct}%
                </button>
              ))}
              <input
                type="number"
                min={0}
                max={100}
                value={discountPct}
                onChange={(e) => onSetDiscount(Number(e.target.value))}
                className="w-14 rounded-md border border-gray-200 px-2 py-0.5 text-xs text-right focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({discountPct}%)</span>
                <span>−₹{discountAmt.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Tax (5% GST)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={onCheckout}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow hover:bg-blue-500 active:scale-95 transition"
          >
            Proceed to Payment →
          </button>
        </div>
      )}
    </div>
  );
}
