"use client";

import type { Product } from "@/types/pos";

interface Props {
  product: Product;
  onAdd: (product: Product) => void;
  cartQty: number;
}

export function ProductCard({ product, onAdd, cartQty }: Props) {
  const outOfStock = product.stock === 0;
  const maxReached = cartQty >= product.stock;

  return (
    <button
      onClick={() => !outOfStock && !maxReached && onAdd(product)}
      disabled={outOfStock || maxReached}
      className={[
        "relative flex flex-col rounded-xl border bg-white p-4 text-left transition",
        "hover:shadow-md hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:border-gray-200",
      ].join(" ")}
    >
      {/* Category badge */}
      <span className="mb-2 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
        {product.category}
      </span>

      {/* Name */}
      <p className="flex-1 text-sm font-medium text-gray-800 leading-snug">
        {product.name}
      </p>

      {/* Price + stock */}
      <div className="mt-3 flex items-end justify-between">
        <span className="text-base font-bold text-gray-900">
          ₹{product.price.toFixed(2)}
        </span>
        <span className={`text-xs ${product.stock < 10 ? "text-amber-500" : "text-gray-400"}`}>
          {outOfStock ? "Out of stock" : `${product.stock} left`}
        </span>
      </div>

      {/* Cart qty badge */}
      {cartQty > 0 && (
        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
          {cartQty}
        </span>
      )}
    </button>
  );
}
