"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { ProductGrid } from "@/components/pos/ProductGrid";
import { Cart } from "@/components/pos/Cart";
import { CheckoutModal } from "@/components/pos/CheckoutModal";
import { Receipt } from "@/components/pos/Receipt";
import type { Product, Order, PaymentMethod } from "@/types/pos";

export default function POSPage() {
  const router = useRouter();
  const cart = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [cashierName, setCashierName] = useState("Cashier");

  const [showCheckout, setShowCheckout] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Load products from API
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products`,
          { credentials: "include" }
        );
        if (res.status === 401) { router.push("/login"); return; }
        const data = await res.json();
        setProducts(data);
      } catch {
        // Dev fallback — remove once API is live
        setProducts(MOCK_PRODUCTS);
      } finally {
        setLoadingProducts(false);
      }
    }
    fetchProducts();
  }, [router]);

  async function handleConfirmPayment(method: PaymentMethod) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/orders`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
          discountPct: cart.discountPct,
          paymentMethod: method,
        }),
      }
    );

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message ?? "Order failed");
    }

    const saved = await res.json();

    setCompletedOrder({
      id: saved.id,
      items: cart.items,
      subtotal: cart.subtotal,
      discount: cart.discountAmt,
      tax: cart.tax,
      total: cart.total,
      paymentMethod: method,
      createdAt: new Date(),
      cashierName,
    });
    setShowCheckout(false);
  }

  function handleNewOrder() {
    setCompletedOrder(null);
    cart.clearCart();
  }

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-blue-600">Megamart</span>
          <span className="text-gray-300">|</span>
          <span className="text-sm text-gray-500">POS Terminal</span>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span>{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
          <button
            onClick={() => {
              fetch("/api/auth/session", { method: "DELETE" });
              router.push("/login");
            }}
            className="text-red-400 hover:text-red-600"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Main split */}
      <div className="flex flex-1 overflow-hidden gap-4 p-4">
        {/* Left — product grid */}
        <main className="flex-1 overflow-hidden">
          {loadingProducts ? (
            <div className="flex h-full items-center justify-center text-gray-400 text-sm">
              Loading products…
            </div>
          ) : (
            <ProductGrid
              products={products}
              cartItems={cart.items}
              onAdd={cart.addItem}
            />
          )}
        </main>

        {/* Right — cart (fixed 340px) */}
        <aside className="w-80 shrink-0">
          <Cart
            items={cart.items}
            subtotal={cart.subtotal}
            discountPct={cart.discountPct}
            discountAmt={cart.discountAmt}
            tax={cart.tax}
            total={cart.total}
            onUpdateQty={cart.updateQty}
            onRemove={cart.removeItem}
            onSetDiscount={cart.setDiscountPct}
            onCheckout={() => setShowCheckout(true)}
            onClear={cart.clearCart}
          />
        </aside>
      </div>

      {/* Modals */}
      {showCheckout && (
        <CheckoutModal
          items={cart.items}
          subtotal={cart.subtotal}
          discountAmt={cart.discountAmt}
          tax={cart.tax}
          total={cart.total}
          onConfirm={handleConfirmPayment}
          onClose={() => setShowCheckout(false)}
        />
      )}

      {completedOrder && (
        <Receipt order={completedOrder} onNewOrder={handleNewOrder} />
      )}
    </div>
  );
}

// ─── Dev mock — remove once /products API is live ─────────────────
const MOCK_PRODUCTS: Product[] = [
  { id: "1", sku: "GRC-001", name: "Basmati Rice 5kg",    price: 450, stock: 100, category: "Grocery" },
  { id: "2", sku: "GRC-002", name: "Sunflower Oil 1L",    price: 185, stock: 60,  category: "Grocery" },
  { id: "3", sku: "GRC-003", name: "Toor Dal 1kg",        price: 120, stock: 80,  category: "Grocery" },
  { id: "4", sku: "BEV-001", name: "Mineral Water 1L",    price: 20,  stock: 200, category: "Beverages" },
  { id: "5", sku: "BEV-002", name: "Orange Juice 500ml",  price: 65,  stock: 40,  category: "Beverages" },
  { id: "6", sku: "SNK-001", name: "Potato Chips 100g",   price: 30,  stock: 90,  category: "Snacks" },
  { id: "7", sku: "SNK-002", name: "Biscuits (Oreo)",     price: 50,  stock: 75,  category: "Snacks" },
  { id: "8", sku: "DRY-001", name: "Almonds 250g",        price: 280, stock: 35,  category: "Dry Fruits" },
  { id: "9", sku: "DRY-002", name: "Cashews 250g",        price: 320, stock: 20,  category: "Dry Fruits" },
  { id: "10", sku: "HYG-001", name: "Hand Sanitizer 200ml", price: 80, stock: 50, category: "Hygiene" },
];
