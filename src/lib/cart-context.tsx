"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSession } from "next-auth/react";
import { fetchAllProducts } from "./catalog-client";
import type { Product } from "./catalog/types";

export interface CartLine {
  productId: string;
  quantity: number;
  savedForLater: boolean;
}

export interface CartLineItem {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartLineItem[];
  savedItems: CartLineItem[];
  recentlyViewed: Product[];
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  saveForLater: (productId: string) => void;
  moveToCart: (productId: string) => void;
  clearCart: () => void;
  trackViewed: (productId: string) => void;
  subtotal: number;
  count: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "rago_cart";
const VIEWED_KEY = "rago_recently_viewed";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const { status } = useSession();
  const mergedForSession = useRef(false);

  useEffect(() => {
    // One-time hydration from localStorage, which only exists client-side —
    // this can't move to render without causing a hydration mismatch.
    try {
      const raw = window.localStorage.getItem(CART_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setLines(JSON.parse(raw));
      const viewedRaw = window.localStorage.getItem(VIEWED_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (viewedRaw) setViewedIds(JSON.parse(viewedRaw));
    } catch {
      // corrupt/blocked storage — start from an empty cart rather than throwing
    }
    setHydrated(true);

    // Product data now lives in Postgres, not a static import — cache the
    // catalog once so cart/wishlist/recently-viewed can resolve productIds
    // to full Product objects synchronously everywhere below.
    fetchAllProducts()
      .then(setCatalog)
      .catch(() => setCatalog([]));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  // One-time merge on sign-in: union the server cart into the local
  // (guest) cart, then push the merged result back so both sides agree.
  // Guests (status === "unauthenticated") never hit the network here.
  useEffect(() => {
    if (status !== "authenticated" || !hydrated || mergedForSession.current) return;
    mergedForSession.current = true;

    fetch("/api/cart")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { lines?: CartLine[] } | null) => {
        if (!data?.lines) return;
        setLines((prev) => {
          const merged = [...prev];
          for (const serverLine of data.lines!) {
            const existing = merged.find((l) => l.productId === serverLine.productId);
            if (existing) {
              existing.quantity = Math.max(existing.quantity, serverLine.quantity);
            } else {
              merged.push(serverLine);
            }
          }
          return merged;
        });
      })
      .catch(() => {
        // server cart unreachable — keep whatever is in localStorage
      });
  }, [status, hydrated]);

  // Keep the server cart in sync for signed-in users; guests stay purely
  // localStorage-based exactly as before.
  useEffect(() => {
    if (!hydrated || status !== "authenticated" || !mergedForSession.current) return;
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    }).catch(() => {
      // best-effort sync — localStorage remains the source of truth on failure
    });
  }, [lines, hydrated, status]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(VIEWED_KEY, JSON.stringify(viewedIds));
  }, [viewedIds, hydrated]);

  const addItem = (productId: string, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === productId && !l.savedForLater);
      if (existing) {
        return prev.map((l) =>
          l.productId === productId && !l.savedForLater
            ? { ...l, quantity: l.quantity + quantity }
            : l
        );
      }
      return [...prev, { productId, quantity, savedForLater: false }];
    });
  };

  const removeItem = (productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  };

  const setQuantity = (productId: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => (l.productId === productId ? { ...l, quantity: Math.max(1, quantity) } : l))
    );
  };

  const saveForLater = (productId: string) => {
    setLines((prev) => prev.map((l) => (l.productId === productId ? { ...l, savedForLater: true } : l)));
  };

  const moveToCart = (productId: string) => {
    setLines((prev) => prev.map((l) => (l.productId === productId ? { ...l, savedForLater: false } : l)));
  };

  const clearCart = () => setLines([]);

  const trackViewed = (productId: string) => {
    setViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  };

  const items = useMemo(
    () =>
      lines
        .filter((l) => !l.savedForLater)
        .map((l) => ({ product: catalog.find((p) => p.id === l.productId), quantity: l.quantity }))
        .filter((i): i is CartLineItem => Boolean(i.product)),
    [lines, catalog]
  );

  const savedItems = useMemo(
    () =>
      lines
        .filter((l) => l.savedForLater)
        .map((l) => ({ product: catalog.find((p) => p.id === l.productId), quantity: l.quantity }))
        .filter((i): i is CartLineItem => Boolean(i.product)),
    [lines, catalog]
  );

  const recentlyViewed = useMemo(
    () => viewedIds.map((id) => catalog.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
    [viewedIds, catalog]
  );

  const subtotal = items.reduce((sum, i) => sum + i.product.pricing.amount * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        savedItems,
        recentlyViewed,
        addItem,
        removeItem,
        setQuantity,
        saveForLater,
        moveToCart,
        clearCart,
        trackViewed,
        subtotal,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
