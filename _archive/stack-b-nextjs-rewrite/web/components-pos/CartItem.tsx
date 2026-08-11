"use client";

import type { CartItem as CartItemType } from "@/types/pos";

interface Props {
  item: CartItemType;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ item, onUpdateQty, onRemove }: Props) {
  const lineTotal = item.product.price * item.quantity;

  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-100 bg-white p-3">
      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-800">
          {item.product.name}
        </p>
        <p className="text-xs text-gray-400">
          ₹{item.product.price.toFixed(2)} each
        </p>
      </div>

      {/* Qty stepper */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
          className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50"
        >−</button>
        <span className="w-6 text-center text-sm font-semibold tabular-nums">
          {item.quantity}
        </span>
        <button
          onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
          disabled={item.quantity >= item.product.stock}
          className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
        >+</button>
      </div>

      {/* Line total */}
      <div className="text-right">
        <p className="text-sm font-semibold text-gray-900">
          ₹{lineTotal.toFixed(2)}
        </p>
        <button
          onClick={() => onRemove(item.product.id)}
          className="mt-0.5 text-xs text-red-400 hover:text-red-600"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
