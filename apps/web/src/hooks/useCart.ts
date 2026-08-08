"use client";

import { useState, useCallback, useMemo } from "react";
import type { CartItem, Product } from "@/types/pos";

const TAX_RATE = 0.05; // 5% GST — adjust as needed

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [discountPct, setDiscountPct] = useState(0); // 0–100

  const addItem = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) }
            : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(qty, i.product.stock) }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountPct(0);
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, i) => sum + i.product.price * i.quantity,
      0
    );
    const discountAmt = (subtotal * discountPct) / 100;
    const afterDiscount = subtotal - discountAmt;
    const tax = afterDiscount * TAX_RATE;
    const total = afterDiscount + tax;
    return { subtotal, discountAmt, tax, total };
  }, [items, discountPct]);

  return {
    items,
    discountPct,
    setDiscountPct,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    ...totals,
    itemCount: items.reduce((n, i) => n + i.quantity, 0),
  };
}
