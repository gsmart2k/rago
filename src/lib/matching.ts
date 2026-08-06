import type { Product } from "./catalog/types";
import { analyzeStyleSignal, wordOverlap } from "./recommendation-engine";
import type { OutfitInput, StyleSignal } from "./recommendation-engine";

/**
 * Search Product Database step of the AI Watch Finder:
 * User Input -> RAGO Style Rules (analyzeStyleSignal) -> Search Product
 * Database (products, fetched by the caller) -> Top 3 Products -> Add to Cart.
 *
 * The rules engine never invents a watch — it derives an ideal metal/dial/
 * strap profile, and this module scores whatever *real, in-stock* catalog
 * products it's given against that profile. It takes `products` as a plain
 * argument (rather than importing them) so it stays pure and environment-
 * agnostic: callers fetch from Postgres (lib/catalog/server.ts) and pass the
 * array in. The AI layer (see /api/recommend) may only polish the reason
 * text for the #1 match; it cannot change which products are returned or
 * their order.
 */

export interface ProductMatch {
  product: Product;
  score: number;
  reason: string;
}

function rawScore(product: Product, signal: StyleSignal): number {
  let score = 0;
  if (product.styleTags.includes(signal.styleTag)) score += 3;
  if (product.occasionTags.includes(signal.occasionTag)) score += 3;
  score += wordOverlap(product.metal, signal.metal.label) * 1.5;
  score += wordOverlap(product.dialColor, signal.dial) * 1.5;
  score += wordOverlap(`${product.strapColor} ${product.strapType}`, signal.strap.label) * 1.5;
  score += (product.rating - 4) * 0.5;
  return score;
}

function composeProductReason(product: Product, signal: StyleSignal, input: OutfitInput): string {
  const strapClause = signal.strap.matched
    ? `its ${product.strapColor.toLowerCase()} ${product.strapType.toLowerCase()} strap echoes your ${input.shoes} shoes`
    : `its ${product.strapType.toLowerCase()} strap keeps things versatile against your ${input.shoes} shoes`;
  const dialClause = `the ${product.dialColor.toLowerCase()} dial reads ${signal.occasionAdjective} for ${input.occasion}`;
  return `${strapClause}, while ${dialClause}.`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Ranks the given in-stock catalog products against an outfit and returns the top `count`. */
export function matchProducts(input: OutfitInput, products: Product[], count = 3): ProductMatch[] {
  const signal = analyzeStyleSignal(input);
  const inStock = products.filter((p) => p.inventory.inStock);
  const scored = inStock.map((product) => ({ product, raw: rawScore(product, signal) }));
  const maxRaw = Math.max(...scored.map((s) => s.raw), 0);

  return scored
    .sort((a, b) => b.raw - a.raw)
    .slice(0, count)
    .map(({ product, raw }, index) => {
      const score =
        index === 0
          ? signal.confidence
          : clamp(signal.confidence - (maxRaw - raw) * 2 - index, 60, 98);
      return {
        product,
        score: Math.round(score),
        reason: composeProductReason(product, signal, input),
      };
    });
}

/** Full-catalog ranking, used to look up a single product's match against an outfit. */
export function matchScoreForProduct(product: Product, input: OutfitInput, products: Product[]): ProductMatch {
  const ranked = matchProducts(input, products, products.length);
  return (
    ranked.find((m) => m.product.id === product.id) ?? {
      product,
      score: 60,
      reason: "This piece sits outside the strongest matches for your outfit, but still wears well.",
    }
  );
}

/**
 * Generic "how versatile is this piece" score for product pages visited
 * without a saved style profile — breadth of occasion/style coverage plus
 * a small nudge for well-reviewed pieces, not tied to any specific outfit.
 */
export function versatilityScore(product: Product): number {
  const base =
    60 + product.occasionTags.length * 6 + product.styleTags.length * 4 + (product.rating - 4) * 10;
  return Math.max(60, Math.min(96, Math.round(base)));
}
