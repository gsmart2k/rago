"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { priceLabel } from "@/lib/catalog";
import { useCart } from "@/lib/cart-context";
import { isWishlisted, toggleWishlist } from "@/lib/wishlist";
import type { Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

const BG_TONE: Record<Product["visual"]["bgTone"], string> = {
  obsidian: "bg-surface",
  champagne: "bg-obsidian-soft",
  graphite: "bg-obsidian-soft",
};

interface ProductCardProps {
  product: Product;
  index?: number;
  matchScore?: number;
  className?: string;
}

export function ProductCard({ product, index = 0, matchScore, className }: ProductCardProps) {
  const { addItem } = useCart();
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const sync = () => setWishlisted(isWishlisted(product.id));
    sync();
    window.addEventListener("rago-wishlist-change", sync);
    return () => window.removeEventListener("rago-wishlist-change", sync);
  }, [product.id]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: (index % 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group relative flex flex-col border border-ink/10 hover:border-ink/25 transition-colors duration-500", className)}
    >
      <div className={cn("relative aspect-square overflow-hidden", BG_TONE[product.visual.bgTone])}>
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <WatchGlyph
            strokeColor={product.visual.accentColor}
            className="p-10 transition-transform duration-700 group-hover:scale-105"
          />
        </Link>
        {matchScore !== undefined && (
          <span className="absolute top-4 left-4 text-[10px] uppercase tracking-luxury bg-obsidian/80 border border-gold/40 text-gold px-3 py-1.5">
            {matchScore}% Match
          </span>
        )}
        {!product.inventory.inStock && (
          <span className="absolute top-4 right-4 text-[10px] uppercase tracking-luxury bg-obsidian/80 border border-ink/20 text-gray-soft px-3 py-1.5">
            Sold Out
          </span>
        )}
        <button
          type="button"
          onClick={() => setWishlisted(toggleWishlist(product.id).includes(product.id))}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute bottom-3 right-3 h-8 w-8 flex items-center justify-center bg-obsidian/70 border border-ink/15 hover:border-gold/60 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill={wishlisted ? "#C6A15B" : "none"}>
            <path
              d="M12 20s-7-4.35-9.5-8.5C1 8.5 2.5 5 6 5c2 0 3.5 1.2 4.2 2.6C10.9 6.2 12.4 5 14.4 5c3.5 0 5 3.5 3.5 6.5C15.4 15.65 12 20 12 20Z"
              stroke={wishlisted ? "#C6A15B" : "#fff"}
              strokeWidth="1.3"
            />
          </svg>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <span className="text-[10px] uppercase tracking-luxury text-gray-soft">{product.brandName}</span>
        <Link href={`/products/${product.slug}`}>
          <h3 className="mt-2 font-serif text-xl text-ink hover:text-gold transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-xs text-gray-soft">
          {product.caseSize} &middot; {product.metal} &middot; {product.movement}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="font-serif text-lg text-champagne">
            {priceLabel(product.pricing.amount)}
          </span>
          <span className="text-[10px] uppercase tracking-luxury text-gray-soft">
            ★ {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => addItem(product.id)}
          disabled={!product.inventory.inStock}
          className="mt-5 text-[10px] uppercase tracking-luxury text-gold border border-gold/50 py-3 hover:bg-gold hover:text-obsidian transition-colors duration-300 disabled:opacity-30 disabled:pointer-events-none"
        >
          {product.inventory.inStock ? "Add to Cart" : "Sold Out"}
        </button>
      </div>
    </motion.div>
  );
}
