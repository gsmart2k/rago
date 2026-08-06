"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/ui/product-card";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { useCart } from "@/lib/cart-context";
import { getSavedMatchSession } from "@/lib/ai";
import { fetchAllProducts } from "@/lib/catalog-client";
import { matchProducts } from "@/lib/matching";
import type { ProductMatch } from "@/lib/matching";

const FALLBACK_INPUT = {
  shirt: "white",
  pants: "charcoal",
  shoes: "brown",
  occasion: "formal event" as const,
  style: "classic" as const,
};

export default function AIWatchFinderResultsPage() {
  const [matches, setMatches] = useState<ProductMatch[] | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [shareState, setShareState] = useState<"idle" | "copied">("idle");
  const { addItem } = useCart();

  useEffect(() => {
    // Product data now lives in Postgres — fetch the catalog once, then
    // resolve the saved session (or fall back to a default outfit) against
    // it entirely client-side, since matchProducts() is pure.
    fetchAllProducts()
      .then((products) => {
        const session = getSavedMatchSession();
        if (session) {
          const resolved = session.matches
            .map((m) => {
              const product = products.find((p) => p.id === m.productId);
              return product ? { product, score: m.score, reason: m.reason } : null;
            })
            .filter((m): m is ProductMatch => Boolean(m));
          if (resolved.length > 0) {
            setMatches(resolved);
            setOccasion(session.answers.occasion);
            return;
          }
        }
        setMatches(matchProducts(FALLBACK_INPUT, products, 3));
        setOccasion("Formal Event");
      })
      .catch(() => {
        setMatches([]);
        setOccasion("Formal Event");
      });
  }, []);

  const handleAddAll = () => {
    matches?.forEach((m) => addItem(m.product.id));
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "My RAGO Matches", url });
        return;
      } catch {
        // user cancelled — fall through to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 2200);
    }
  };

  if (!matches) {
    return <div className="min-h-screen bg-surface" />;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="text-[11px] uppercase tracking-luxury text-gold">
              Your RAGO Matches
            </span>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl text-ink">
              Three pieces, chosen for {occasion ?? "your outfit"}.
            </h1>
            <p className="mt-4 text-gray-soft">
              Ranked by RAGO&rsquo;s style rules against the real collection — not a random pick.
            </p>
          </motion.div>

          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {matches.map((match, i) => (
              <motion.div
                key={match.product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={match.product} matchScore={match.score} index={i} />
                <p className="mt-4 text-sm italic text-gray-soft leading-relaxed px-1">
                  &ldquo;{match.reason}&rdquo;
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-20 flex flex-col sm:flex-row items-center justify-center gap-5"
          >
            <LuxuryButton onClick={handleAddAll} size="md" className="w-full sm:w-auto">
              Add All to Cart
            </LuxuryButton>
            <LuxuryButton
              onClick={handleShare}
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
            >
              {shareState === "copied" ? "Link Copied" : "Share Results"}
            </LuxuryButton>
            <LuxuryButton
              href="/ai-watch-finder"
              variant="ghost"
              size="md"
              className="w-full sm:w-auto"
            >
              Try Another Outfit
            </LuxuryButton>
          </motion.div>

          <div className="mt-6 text-center">
            <Link
              href="/shop"
              className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
            >
              Or Browse the Full Collection
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
