import { fetchAllProducts } from "./catalog-client";
import { matchProducts } from "./matching";
import type { ProductMatch } from "./matching";
import type { Occasion as EngineOccasion, OutfitInput, Style as EngineStyle } from "./recommendation-engine";
import type { StyleAnswers } from "./types";

/**
 * AI Watch Finder orchestration layer.
 *
 * generateMatches() follows: User Input -> RAGO Style Rules -> Search
 * Product Database -> Top 3 Products. The rules engine + matching.ts
 * always run first and decide which real catalog products qualify;
 * /api/recommend layers an LLM-composed explanation on top of the #1
 * match. If the API is unreachable or no key is configured, this falls
 * back to calling matchProducts() directly — the app never depends on
 * the network to return results.
 */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function toOutfitInput(answers: StyleAnswers): OutfitInput | null {
  if (!answers.occasion || !answers.style || !answers.shirt || !answers.pants || !answers.shoes) {
    return null;
  }
  return {
    shirt: answers.shirt,
    pants: answers.pants,
    shoes: answers.shoes,
    occasion: answers.occasion.toLowerCase() as EngineOccasion,
    style: answers.style.toLowerCase() as EngineStyle,
  };
}

/**
 * Simulates analysis of an outfit before matching. Ready to be replaced
 * by a real vision-model call keyed on the uploaded image.
 */
export async function analyzeOutfit(answers: StyleAnswers): Promise<StyleAnswers> {
  await wait(700);
  return answers;
}

interface RecommendApiMatch {
  productId: string;
  score: number;
  reason: string;
}

/** Computes the top 3 catalog matches for a set of style answers. */
export async function generateMatches(answers: StyleAnswers): Promise<ProductMatch[]> {
  const outfitInput = toOutfitInput(answers);
  if (!outfitInput) {
    throw new Error("generateMatches called with incomplete answers");
  }

  const catalog = await fetchAllProducts();

  try {
    const response = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(outfitInput),
    });
    if (!response.ok) throw new Error(`/api/recommend responded ${response.status}`);
    const data = (await response.json()) as { matches: RecommendApiMatch[] };
    const matches = data.matches
      .map((m) => {
        const product = catalog.find((p) => p.id === m.productId);
        return product ? { product, score: m.score, reason: m.reason } : null;
      })
      .filter((m): m is ProductMatch => Boolean(m));
    if (matches.length === 0) throw new Error("No resolvable matches in API response");
    return matches;
  } catch {
    // Network/API unavailable — fall back to matching against the catalog directly.
    return matchProducts(outfitInput, catalog, 3);
  }
}

export interface StyleMatchSession {
  answers: StyleAnswers;
  matches: RecommendApiMatch[];
  savedAt: string;
}

const SESSION_KEY = "rago_style_match_session";

/** Persists the user's most recent AI Watch Finder result. */
export function saveMatchSession(answers: StyleAnswers, matches: ProductMatch[]): void {
  if (typeof window === "undefined") return;
  const payload: StyleMatchSession = {
    answers,
    matches: matches.map((m) => ({ productId: m.product.id, score: m.score, reason: m.reason })),
    savedAt: new Date().toISOString(),
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
}

export function getSavedMatchSession(): StyleMatchSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StyleMatchSession;
  } catch {
    return null;
  }
}

const ANSWERS_KEY = "rago_style_answers";

export function saveStyleAnswers(answers: StyleAnswers): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(answers));
}

export function getStyleAnswers(): StyleAnswers | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(ANSWERS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StyleAnswers;
  } catch {
    return null;
  }
}

export const EMPTY_ANSWERS: StyleAnswers = {
  occasion: null,
  shirt: null,
  pants: null,
  shoes: null,
  style: null,
  imageDataUrl: null,
};
