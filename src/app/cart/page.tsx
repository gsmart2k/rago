"use client";

import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { useCart } from "@/lib/cart-context";
import { priceLabel } from "@/lib/catalog";

const FREE_SHIPPING = 0;

export default function CartPage() {
  const { items, savedItems, recentlyViewed, removeItem, setQuantity, saveForLater, moveToCart, subtotal } =
    useCart();

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-serif text-4xl sm:text-5xl text-ink">Your Cart</h1>

          {items.length === 0 ? (
            <div className="mt-16 border border-ink/10 py-24 text-center">
              <p className="text-gray-soft">Your cart is empty.</p>
              <LuxuryButton href="/shop" size="md" className="mt-6">
                Shop The Collection
              </LuxuryButton>
            </div>
          ) : (
            <div className="mt-14 grid lg:grid-cols-[1fr_360px] gap-16">
              <div className="space-y-6">
                {items.map(({ product, quantity }) => {
                  return (
                    <div
                      key={product.id}
                      className="flex gap-6 border border-ink/10 p-5"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 bg-obsidian-soft"
                      >
                        <WatchGlyph strokeColor={product.visual.accentColor} className="p-4" />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <span className="text-[10px] uppercase tracking-luxury text-gray-soft">
                              {product.brandName}
                            </span>
                            <Link href={`/products/${product.slug}`}>
                              <h3 className="font-serif text-lg text-ink hover:text-gold transition-colors">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="text-xs text-gray-soft mt-1">
                              {product.caseSize} &middot; {product.metal}
                            </p>
                          </div>
                          <span className="font-serif text-champagne shrink-0">
                            {priceLabel(product.pricing.amount * quantity)}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-6">
                          <div className="flex items-center border border-ink/15">
                            <button
                              type="button"
                              onClick={() => setQuantity(product.id, quantity - 1)}
                              className="px-3 py-1.5 text-ink hover:text-gold transition-colors"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="w-8 text-center text-sm">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => setQuantity(product.id, quantity + 1)}
                              className="px-3 py-1.5 text-ink hover:text-gold transition-colors"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => saveForLater(product.id)}
                            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
                          >
                            Save for Later
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border border-ink/10 p-8 h-fit sticky top-32">
                <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-6">
                  Order Summary
                </h2>
                <div className="flex items-center justify-between text-sm text-gray-soft">
                  <span>Subtotal</span>
                  <span className="text-ink">{priceLabel(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-soft mt-3">
                  <span>Shipping</span>
                  <span className="text-ink">{FREE_SHIPPING === 0 ? "Free" : priceLabel(FREE_SHIPPING)}</span>
                </div>
                <div className="hairline my-6" />
                <div className="flex items-center justify-between">
                  <span className="text-ink">Total</span>
                  <span className="font-serif text-2xl text-champagne">{priceLabel(subtotal)}</span>
                </div>
                <LuxuryButton href="/checkout" size="md" className="mt-8 w-full">
                  Proceed to Checkout
                </LuxuryButton>
                <Link
                  href="/shop"
                  className="mt-4 block text-center text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          )}

          {savedItems.length > 0 && (
            <div className="mt-20 border-t border-ink/10 pt-14">
              <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-8">
                Saved for Later
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedItems.map(({ product }) => (
                  <div key={product.id} className="border border-ink/10 p-5 flex gap-4">
                    <div className="h-16 w-16 shrink-0 bg-obsidian-soft">
                      <WatchGlyph strokeColor={product.visual.accentColor} className="p-2.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-sm text-ink truncate">{product.name}</h3>
                      <span className="text-xs text-champagne">{priceLabel(product.pricing.amount)}</span>
                      <button
                        type="button"
                        onClick={() => moveToCart(product.id)}
                        className="mt-2 block text-[10px] uppercase tracking-luxury text-gold hover:text-champagne transition-colors"
                      >
                        Move to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentlyViewed.length > 0 && (
            <div className="mt-20 border-t border-ink/10 pt-14">
              <h2 className="text-[11px] uppercase tracking-luxury text-gold mb-8">
                Recently Viewed
              </h2>
              <div className="flex gap-6 overflow-x-auto pb-2">
                {recentlyViewed.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="shrink-0 w-40 group"
                  >
                    <div className="h-40 w-40 bg-obsidian-soft border border-ink/10 group-hover:border-ink/25 transition-colors">
                      <WatchGlyph strokeColor={product.visual.accentColor} className="p-6" />
                    </div>
                    <h3 className="mt-3 text-sm text-ink group-hover:text-gold transition-colors truncate">
                      {product.name}
                    </h3>
                    <span className="text-xs text-champagne">{priceLabel(product.pricing.amount)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
