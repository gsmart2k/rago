"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { getOrders } from "@/lib/orders";
import type { Order } from "@/lib/orders";
import { getWishlist, toggleWishlist } from "@/lib/wishlist";
import { getSavedMatchSession } from "@/lib/ai";
import { priceLabel } from "@/lib/catalog";
import { fetchAllProducts } from "@/lib/catalog-client";
import type { Product } from "@/lib/catalog/types";

interface DbOrder {
  id: string;
  orderNumber: string;
  subtotalAmount: number;
  createdAt: string;
  items: { name: string; quantity: number }[];
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [dbOrders, setDbOrders] = useState<DbOrder[] | null>(null);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [matchSession, setMatchSession] = useState<ReturnType<typeof getSavedMatchSession>>(null);

  useEffect(() => {
    // Reads from localStorage, which only exists client-side — this can't
    // move to render without causing a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrders(getOrders());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMatchSession(getSavedMatchSession());

    // Product data now lives in Postgres — fetch once and resolve the
    // wishlist's productIds against it.
    fetchAllProducts()
      .then((products) => {
        setCatalog(products);
        const wishlistIds = getWishlist();
        setWishlistProducts(products.filter((p) => wishlistIds.includes(p.id)));
      })
      .catch(() => {
        setCatalog([]);
        setWishlistProducts([]);
      });
  }, []);

  useEffect(() => {
    if (status !== "authenticated") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDbOrders(null);
      return;
    }
    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { orders?: DbOrder[] } | null) => setDbOrders(data?.orders ?? []))
      .catch(() => setDbOrders([]));
  }, [status]);

  const removeFromWishlist = (id: string) => {
    const next = toggleWishlist(id);
    setWishlistProducts(catalog.filter((p) => next.includes(p.id)));
  };

  const signedIn = status === "authenticated";

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-luxury text-gold">Your Account</span>
              <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">
                {signedIn ? session.user?.name ?? "Profile" : "Profile"}
              </h1>
              <p className="mt-3 text-sm text-gray-soft">
                {signedIn
                  ? `Signed in as ${session.user?.email}. Orders sync to your account; saved watches stay on this device.`
                  : "Stored on this device — orders, saved watches, and your latest AI Watch Finder result."}
              </p>
            </div>

            {signedIn ? (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors border border-ink/15 px-5 py-3"
              >
                Sign Out
              </button>
            ) : (
              <LuxuryButton href="/login" size="md">
                Sign In
              </LuxuryButton>
            )}
          </div>

          <section className="mt-16">
            <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-6">Order History</h2>
            {signedIn ? (
              !dbOrders ? (
                <p className="text-sm text-gray-soft">Loading your orders…</p>
              ) : dbOrders.length === 0 ? (
                <p className="text-sm text-gray-soft">No orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {dbOrders.map((order) => (
                    <div key={order.id} className="border border-ink/10 p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-ink text-sm">{order.orderNumber}</span>
                          <span className="ml-3 text-xs text-gray-soft">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="font-serif text-lg text-champagne">
                          {priceLabel(order.subtotalAmount)}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-gray-soft">
                        {order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              )
            ) : orders.length === 0 ? (
              <p className="text-sm text-gray-soft">
                No orders yet. <Link href="/login" className="text-gold hover:text-champagne">Sign in</Link> to keep a permanent order history.
              </p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="border border-ink/10 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-ink text-sm">{order.id}</span>
                        <span className="ml-3 text-xs text-gray-soft">
                          {new Date(order.placedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <span className="font-serif text-lg text-champagne">
                        {priceLabel(order.subtotal)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-gray-soft">
                      {order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-16">
            <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-6">Saved Watches</h2>
            {wishlistProducts.length === 0 ? (
              <p className="text-sm text-gray-soft">
                Nothing saved yet — tap the heart on any watch to keep it here.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistProducts.map((product) => (
                  <div key={product.id} className="border border-ink/10 p-5 flex gap-4">
                    <Link href={`/products/${product.slug}`} className="h-16 w-16 shrink-0 bg-obsidian-soft">
                      <WatchGlyph strokeColor={product.visual.accentColor} className="p-2.5" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${product.slug}`}>
                        <h3 className="font-serif text-sm text-ink hover:text-gold transition-colors truncate">
                          {product.name}
                        </h3>
                      </Link>
                      <span className="text-xs text-champagne">{priceLabel(product.pricing.amount)}</span>
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(product.id)}
                        className="mt-2 block text-[10px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-16">
            <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-6">
              Your Style Profile
            </h2>
            {!matchSession ? (
              <div className="border border-ink/10 p-6">
                <p className="text-sm text-gray-soft">
                  You haven&rsquo;t used the AI Watch Finder yet.
                </p>
                <LuxuryButton href="/ai-watch-finder" size="md" className="mt-4">
                  Find My Watch
                </LuxuryButton>
              </div>
            ) : (
              <div className="border border-ink/10 p-6">
                <p className="text-sm text-gray-soft">
                  Occasion: <span className="text-ink">{matchSession.answers.occasion}</span> &middot;
                  {" "}Style: <span className="text-ink">{matchSession.answers.style}</span>
                </p>
                <p className="mt-2 text-xs text-gray-soft">
                  Saved {new Date(matchSession.savedAt).toLocaleDateString()}
                </p>
                <LuxuryButton href="/ai-watch-finder/results" size="md" className="mt-5">
                  View Matches
                </LuxuryButton>
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
