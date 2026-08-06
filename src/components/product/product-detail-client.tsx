"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { ProductCard } from "@/components/ui/product-card";
import { ProductAIChat } from "@/components/product/product-ai-chat";
import { useCart } from "@/lib/cart-context";
import { priceLabel } from "@/lib/catalog";
import { fetchMatchScore } from "@/lib/catalog-client";
import { getStyleAnswers, toOutfitInput } from "@/lib/ai";
import { versatilityScore } from "@/lib/matching";
import type { Brand, Product, ProductReview } from "@/lib/catalog/types";

interface ProductDetailClientProps {
  product: Product;
  brand: Brand | undefined;
  reviews: ProductReview[];
  related: Product[];
}

export function ProductDetailClient({ product, brand, reviews, related }: ProductDetailClientProps) {
  const { addItem, trackViewed } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [match, setMatch] = useState({
    score: versatilityScore(product),
    reason: "",
    personalized: false,
  });

  useEffect(() => {
    trackViewed(product.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  useEffect(() => {
    const answers = getStyleAnswers();
    const outfitInput = answers ? toOutfitInput(answers) : null;
    if (!outfitInput) return;
    fetchMatchScore(product.id, outfitInput).then((result) => {
      if (result) setMatch({ score: result.score, reason: result.reason, personalized: true });
    });
  }, [product.id]);

  const handleAddToCart = () => {
    addItem(product.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-2 text-xs text-gray-soft mb-10">
          <Link href="/shop" className="hover:text-ink transition-colors">Shop</Link>
          <span>/</span>
          <span className="text-ink">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20">
          <div className="relative aspect-square bg-obsidian-soft border border-ink/10">
            <WatchGlyph strokeColor={product.visual.accentColor} className="p-16" />
            {!product.inventory.inStock && (
              <span className="absolute top-6 right-6 text-[10px] uppercase tracking-luxury bg-obsidian/80 border border-ink/20 text-gray-soft px-3 py-1.5">
                Sold Out
              </span>
            )}
          </div>

          <div>
            {brand && (
              <Link
                href="/shop"
                className="text-[11px] uppercase tracking-luxury text-gold hover:text-champagne transition-colors"
              >
                {brand.name}
              </Link>
            )}
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">{product.name}</h1>

            <div className="mt-4 flex items-center gap-4">
              <span className="font-serif text-2xl text-champagne">
                {priceLabel(product.pricing.amount)}
              </span>
              <span className="text-xs text-gray-soft">
                ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <p className="mt-6 text-base text-gray-soft leading-relaxed max-w-lg">
              {product.description}
            </p>

            <div className="mt-8 border border-gold/30 bg-obsidian-soft p-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-luxury text-gold">
                  AI Match Score
                </span>
                <span className="font-serif text-3xl text-gold">{match.score}%</span>
              </div>
              {match.personalized && match.reason && (
                <p className="mt-3 text-sm text-gray-soft italic">&ldquo;{match.reason}&rdquo;</p>
              )}
              {!match.personalized && (
                <p className="mt-3 text-xs text-gray-soft">
                  General versatility score. <Link href="/ai-watch-finder" className="text-gold hover:text-champagne">Take the Watch Finder</Link> for a score matched to your outfit.
                </p>
              )}
              <div className="mt-5">
                <span className="text-[10px] uppercase tracking-luxury text-gray-soft block mb-2">
                  Best For
                </span>
                <ul className="grid grid-cols-2 gap-2">
                  {product.perfectFor.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-ink">
                      <span className="text-gold">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {product.personality.map((trait) => (
                <span
                  key={trait}
                  className="text-[11px] uppercase tracking-luxury text-gray-soft border border-ink/15 px-4 py-2"
                >
                  {trait}
                </span>
              ))}
            </div>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex items-center border border-ink/15">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-3 text-ink hover:text-gold transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-4 py-3 text-ink hover:text-gold transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!product.inventory.inStock}
                className="flex-1 text-[11px] uppercase tracking-luxury text-obsidian bg-gold py-4 hover:bg-champagne transition-colors duration-300 disabled:opacity-30 disabled:pointer-events-none"
              >
                {added ? "Added to Cart" : product.inventory.inStock ? "Add to Cart" : "Sold Out"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="mt-4 w-full text-[11px] uppercase tracking-luxury text-gold border border-gold/40 py-4 hover:bg-gold hover:text-obsidian transition-colors duration-300"
            >
              ✨ Ask RAGO AI About This Watch
            </button>
          </div>
        </div>

        <div className="mt-24 grid sm:grid-cols-2 lg:grid-cols-4 gap-10 border-t border-ink/10 pt-16">
          <DetailBlock title="Craftsmanship" body={product.craftsmanship} />
          <DetailBlock title="Materials" body={product.materials} />
          <DetailBlock
            title="Movement"
            body={`${product.movement} movement, ${product.waterResistance} water resistance, ${product.caseSize} case.`}
          />
          <DetailBlock title="Style Personality" body={product.personality.join(", ")} />
        </div>

        <div className="mt-20 border-t border-ink/10 pt-16">
          <span className="text-[11px] uppercase tracking-luxury text-gold">Reviews</span>
          <h2 className="mt-3 font-serif text-2xl text-ink">
            {product.rating.toFixed(1)} average from {product.reviewCount} reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="mt-6 text-sm text-gray-soft">Be the first to review this piece.</p>
          ) : (
            <div className="mt-8 grid sm:grid-cols-2 gap-8">
              {reviews.map((review) => (
                <div key={review.id} className="border border-ink/10 p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-ink">{review.author}</span>
                    <span className="text-xs text-gold">{"★".repeat(review.rating)}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg text-ink">{review.title}</h3>
                  <p className="mt-2 text-sm text-gray-soft leading-relaxed">{review.body}</p>
                  {review.verified && (
                    <span className="mt-3 inline-block text-[10px] uppercase tracking-luxury text-gray-soft">
                      Verified Purchase
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-20 border-t border-ink/10 pt-16">
            <span className="text-[11px] uppercase tracking-luxury text-gold">Pairs Well With</span>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {chatOpen && <ProductAIChat product={product} onClose={() => setChatOpen(false)} />}
    </>
  );
}

function DetailBlock({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-luxury text-gold">{title}</h3>
      <p className="mt-3 text-sm text-gray-soft leading-relaxed">{body}</p>
    </div>
  );
}
