import type { Metal, Occasion as CatalogOccasion, StylePreference } from "./types";

/**
 * The RAGO Style Brain.
 *
 * This is a hand-authored rules engine, not a model — it encodes the
 * taste decisions a RAGO stylist would make by hand:
 *   - shoe leather dictates strap (and often case) tone, the cardinal
 *     rule of menswear accessory matching
 *   - shirt depth dictates dial contrast
 *   - occasion sets formality, which governs how bold the case/strap
 *     can be
 * It doesn't pick a single watch by name anymore — analyzeStyleSignal()
 * derives RAGO's "ideal" metal/dial/strap for an outfit, and matching.ts
 * scores every product in the real catalog against that ideal to return
 * the top matches. A future vision model only needs to extract
 * { shirt, pants, shoes, occasion, style } from a photo to feed this.
 */

/* ---------------------------------------------------------------- */
/* Public API                                                        */
/* ---------------------------------------------------------------- */

export type Occasion =
  | "business"
  | "casual"
  | "formal event"
  | "date night"
  | "everyday luxury";

export type Style = "minimal" | "classic" | "sport luxury" | "vintage" | "modern";

export interface OutfitInput {
  shirt: string;
  pants: string;
  shoes: string;
  occasion: Occasion;
  style: Style;
}

export interface StyleSignal {
  metal: { family: MetalFamily; label: string };
  dial: string;
  strap: { label: string; matched: boolean };
  confidence: number;
  occasionAdjective: string;
  styleTag: StylePreference;
  occasionTag: CatalogOccasion;
  shoesInput: string;
  shoesTemperature: Temperature;
}

/**
 * Derives RAGO's taste read on an outfit: the ideal metal, dial, and strap,
 * plus a baseline confidence and the catalog tags to match products against.
 * This is the "RAGO Style Rules" step — no product is chosen here.
 */
export function analyzeStyleSignal(input: OutfitInput): StyleSignal {
  const shirt = resolveColor(input.shirt);
  const pants = resolveColor(input.pants);
  const shoes = resolveColor(input.shoes);
  const occasion = OCCASION_PROFILES[input.occasion];

  const palette = paletteTemperature(shirt, pants, shoes);
  const metal = decideMetal(palette.dominant, input.style, occasion);
  const dial = decideDial(shirt, metal.family, input.style);
  const strap = decideStrap(shoes, occasion, input.style);

  const confidence = computeConfidence({
    strapMatched: strap.matched,
    metalAligned: palette.dominant !== "neutral",
    dialClean: shirt.depth !== "mid",
    styleOccasionFit: STYLE_OCCASION_FIT[input.style][input.occasion],
    mixedPalette: palette.warmScore > 0 && palette.coolScore > 0,
  });

  return {
    metal,
    dial,
    strap,
    confidence,
    occasionAdjective: occasion.adjective,
    styleTag: STYLE_TO_TAG[input.style],
    occasionTag: OCCASION_TO_TAG[input.occasion],
    shoesInput: input.shoes,
    shoesTemperature: shoes.temperature,
  };
}

/* ---------------------------------------------------------------- */
/* Color knowledge — RAGO's read on garment color                    */
/* ---------------------------------------------------------------- */

type Temperature = "warm" | "cool" | "neutral";
type Depth = "light" | "mid" | "dark";
type LeatherFamily = "brown" | "tan" | "burgundy" | "black" | null;

interface ColorProfile {
  temperature: Temperature;
  depth: Depth;
  /** Which strap-leather family this color reads as, when worn as footwear. */
  leather: LeatherFamily;
  /** Sneaker/canvas-coded colors that break the "match your leathers" rule. */
  casual: boolean;
}

const COLOR_LIBRARY: Record<string, ColorProfile> = {
  white: { temperature: "neutral", depth: "light", leather: null, casual: true },
  "off white": { temperature: "neutral", depth: "light", leather: null, casual: false },
  ivory: { temperature: "warm", depth: "light", leather: null, casual: false },
  cream: { temperature: "warm", depth: "light", leather: null, casual: false },
  black: { temperature: "neutral", depth: "dark", leather: "black", casual: false },
  charcoal: { temperature: "cool", depth: "dark", leather: null, casual: false },
  grey: { temperature: "cool", depth: "mid", leather: null, casual: false },
  gray: { temperature: "cool", depth: "mid", leather: null, casual: false },
  silver: { temperature: "cool", depth: "light", leather: null, casual: false },
  navy: { temperature: "cool", depth: "dark", leather: null, casual: false },
  blue: { temperature: "cool", depth: "mid", leather: null, casual: false },
  "light blue": { temperature: "cool", depth: "light", leather: null, casual: false },
  "sky blue": { temperature: "cool", depth: "light", leather: null, casual: false },
  denim: { temperature: "cool", depth: "mid", leather: null, casual: true },
  slate: { temperature: "cool", depth: "mid", leather: null, casual: false },
  teal: { temperature: "cool", depth: "mid", leather: null, casual: false },
  brown: { temperature: "warm", depth: "mid", leather: "brown", casual: false },
  chocolate: { temperature: "warm", depth: "dark", leather: "brown", casual: false },
  cognac: { temperature: "warm", depth: "mid", leather: "brown", casual: false },
  tan: { temperature: "warm", depth: "light", leather: "tan", casual: false },
  camel: { temperature: "warm", depth: "mid", leather: "tan", casual: false },
  beige: { temperature: "warm", depth: "light", leather: "tan", casual: false },
  khaki: { temperature: "warm", depth: "mid", leather: null, casual: true },
  stone: { temperature: "neutral", depth: "light", leather: null, casual: false },
  burgundy: { temperature: "warm", depth: "dark", leather: "burgundy", casual: false },
  oxblood: { temperature: "warm", depth: "dark", leather: "burgundy", casual: false },
  wine: { temperature: "warm", depth: "dark", leather: "burgundy", casual: false },
  olive: { temperature: "warm", depth: "dark", leather: null, casual: true },
  rust: { temperature: "warm", depth: "dark", leather: null, casual: false },
  mustard: { temperature: "warm", depth: "mid", leather: null, casual: true },
  pink: { temperature: "warm", depth: "light", leather: null, casual: false },
  red: { temperature: "warm", depth: "mid", leather: null, casual: true },
  green: { temperature: "cool", depth: "mid", leather: null, casual: true },
  purple: { temperature: "cool", depth: "dark", leather: null, casual: false },
};

const COLOR_ALIASES: Record<string, string> = {
  "off-white": "off white",
  offwhite: "off white",
  eggshell: "off white",
  jet: "black",
  onyx: "black",
  gray: "grey",
  heather: "grey",
  cobalt: "blue",
  royal: "blue",
  "royal blue": "blue",
  indigo: "navy",
  "dark blue": "navy",
  "light-blue": "light blue",
  "baby blue": "sky blue",
  chestnut: "cognac",
  caramel: "camel",
  sand: "beige",
  taupe: "stone",
  bordeaux: "burgundy",
  maroon: "burgundy",
  forest: "olive",
  "forest green": "olive",
};

/** Resolves a free-text garment color into RAGO's taxonomy, never throwing. */
function resolveColor(raw: string): ColorProfile {
  const key = raw.trim().toLowerCase();
  const canonical = COLOR_LIBRARY[key] ? key : COLOR_ALIASES[key];
  if (canonical && COLOR_LIBRARY[canonical]) return COLOR_LIBRARY[canonical];
  return guessColor(key);
}

/** Best-effort read for colors outside the catalog (e.g. AI vision output like "sage green"). */
function guessColor(key: string): ColorProfile {
  const depth: Depth = /light|pale|pastel|sky|baby/.test(key)
    ? "light"
    : /dark|deep|charcoal|midnight/.test(key)
      ? "dark"
      : "mid";

  const WARM_HINTS = /brown|tan|camel|beige|khaki|gold|orange|rust|red|burgundy|wine|mustard|olive|cream|ivory/;
  const COOL_HINTS = /blue|navy|grey|gray|slate|teal|green|purple|silver|charcoal/;

  const temperature: Temperature = WARM_HINTS.test(key)
    ? "warm"
    : COOL_HINTS.test(key)
      ? "cool"
      : "neutral";

  const leather: LeatherFamily = /brown|chestnut|cognac/.test(key)
    ? "brown"
    : /tan|camel|beige/.test(key)
      ? "tan"
      : /burgundy|oxblood|wine|maroon/.test(key)
        ? "burgundy"
        : /black|onyx/.test(key)
          ? "black"
          : null;

  return { temperature, depth, leather, casual: /white|canvas|sneaker/.test(key) };
}

/* ---------------------------------------------------------------- */
/* Occasion & style knowledge — RAGO's taste rules                   */
/* ---------------------------------------------------------------- */

interface OccasionProfile {
  /** 1 (weekend-casual) to 5 (black-tie formal). Governs how bold the piece can be. */
  formality: number;
  allowsRubber: boolean;
  adjective: string;
}

const OCCASION_PROFILES: Record<Occasion, OccasionProfile> = {
  business: { formality: 4, allowsRubber: false, adjective: "clean professional" },
  casual: { formality: 1, allowsRubber: true, adjective: "relaxed easygoing" },
  "formal event": { formality: 5, allowsRubber: false, adjective: "polished formal" },
  "date night": { formality: 3, allowsRubber: false, adjective: "warm inviting" },
  "everyday luxury": { formality: 2, allowsRubber: false, adjective: "quietly elevated" },
};

interface StyleProfile {
  /** Which metal family this style leans toward on a temperature-neutral outfit. */
  metalLean: "warm" | "cool" | "either";
}

const STYLE_PROFILES: Record<Style, StyleProfile> = {
  minimal: { metalLean: "either" },
  classic: { metalLean: "either" },
  "sport luxury": { metalLean: "cool" },
  vintage: { metalLean: "warm" },
  modern: { metalLean: "either" },
};

/** How well each style fits each occasion, 0 (clashes) to 4 (ideal) — feeds confidence. */
const STYLE_OCCASION_FIT: Record<Style, Record<Occasion, number>> = {
  minimal: { business: 4, casual: 2, "formal event": 3, "date night": 2, "everyday luxury": 4 },
  classic: { business: 4, casual: 1, "formal event": 4, "date night": 3, "everyday luxury": 3 },
  "sport luxury": { business: 1, casual: 4, "formal event": 1, "date night": 3, "everyday luxury": 3 },
  vintage: { business: 2, casual: 3, "formal event": 2, "date night": 3, "everyday luxury": 4 },
  modern: { business: 2, casual: 3, "formal event": 2, "date night": 4, "everyday luxury": 3 },
};

/* ---------------------------------------------------------------- */
/* Decisions                                                         */
/* ---------------------------------------------------------------- */

function paletteTemperature(
  shirt: ColorProfile,
  pants: ColorProfile,
  shoes: ColorProfile
): { dominant: Temperature; warmScore: number; coolScore: number } {
  // Shoes carry the strongest signal — "match your leathers" is the rule
  // that drives the whole outfit's metal tone in real menswear styling.
  const weighted = [
    { profile: shoes, weight: 2 },
    { profile: pants, weight: 1 },
    { profile: shirt, weight: 0.5 },
  ];

  let warmScore = 0;
  let coolScore = 0;
  for (const { profile, weight } of weighted) {
    if (profile.temperature === "warm") warmScore += weight;
    if (profile.temperature === "cool") coolScore += weight;
  }

  const diff = warmScore - coolScore;
  const dominant: Temperature = diff > 0.5 ? "warm" : diff < -0.5 ? "cool" : "neutral";
  return { dominant, warmScore, coolScore };
}

type MetalFamily = "gold" | "rose-gold" | "silver" | "black";

function decideMetal(
  temp: Temperature,
  style: Style,
  occasion: OccasionProfile
): { family: MetalFamily; label: string } {
  // Vintage pieces read warm/aged regardless of the outfit — patina is part of the taste.
  if (style === "vintage") {
    return temp === "cool"
      ? { family: "silver", label: "Antique Silver" }
      : { family: "gold", label: "Aged Gold" };
  }

  const styleLean = STYLE_PROFILES[style].metalLean;
  const leansWarm = temp === "warm" || (temp === "neutral" && styleLean === "warm");
  const leansCool = temp === "cool" || (temp === "neutral" && styleLean === "cool");

  if (leansWarm) {
    if (style === "sport luxury" || style === "modern") return { family: "rose-gold", label: "Rose Gold" };
    if (occasion.formality >= 5) return { family: "gold", label: "Gold" };
    return { family: "gold", label: "Champagne Gold" };
  }

  if (leansCool) {
    if (style === "sport luxury" || (style === "modern" && occasion.formality <= 2)) {
      return { family: "black", label: "Black Steel" };
    }
    if (occasion.formality >= 5) return { family: "silver", label: "Silver" };
    return { family: "silver", label: "Steel" };
  }

  // No strong signal either way — RAGO's safest, most versatile default.
  return { family: "silver", label: "Steel" };
}

function decideDial(shirt: ColorProfile, metal: MetalFamily, style: Style): string {
  const warmMetal = metal === "gold" || metal === "rose-gold";

  if (shirt.depth === "light") {
    if (style === "minimal") return "White Minimal";
    if (style === "vintage") return "Ivory Sunburst";
    if (style === "modern") return "White Pearl";
    return "White"; // classic, sport luxury
  }

  if (shirt.depth === "dark") {
    // A warm case against a dark shirt wants a light dial for contrast;
    // a cool case stays tonal with a dark dial.
    if (warmMetal) return style === "vintage" ? "Ivory Sunburst" : "Ivory";
    return style === "sport luxury" ? "Black Sunray" : "Black Minimal";
  }

  // Mid-depth shirt (blue, grey, olive...) — let the case set the dial's tone.
  return warmMetal ? "Champagne" : "Silver Sunray";
}

function decideStrap(
  shoes: ColorProfile,
  occasion: OccasionProfile,
  style: Style
): { label: string; matched: boolean } {
  // Black shoes read modern/contemporary better on a steel bracelet than black leather.
  if (shoes.leather === "black" && (style === "modern" || style === "sport luxury")) {
    return { label: "Steel", matched: false };
  }

  // The cardinal rule: leather accessories should share the shoe's leather family.
  if (shoes.leather && !occasion.allowsRubber) {
    const LEATHER_LABEL: Record<Exclude<LeatherFamily, null>, string> = {
      brown: "Brown Leather",
      tan: "Tan Leather",
      burgundy: "Burgundy Leather",
      black: "Black Leather",
    };
    return { label: LEATHER_LABEL[shoes.leather], matched: true };
  }

  if (shoes.casual && (occasion.allowsRubber || style === "sport luxury")) {
    return { label: "Rubber", matched: false };
  }

  return { label: occasion.allowsRubber ? "Rubber" : "Steel", matched: false };
}

interface ConfidenceInputs {
  strapMatched: boolean;
  metalAligned: boolean;
  dialClean: boolean;
  styleOccasionFit: number;
  mixedPalette: boolean;
}

function computeConfidence(inputs: ConfidenceInputs): number {
  let score = 78;
  if (inputs.strapMatched) score += 8;
  if (inputs.metalAligned) score += 6;
  if (inputs.dialClean) score += 4;
  score += inputs.styleOccasionFit;
  if (inputs.mixedPalette) score -= 3;
  return Math.max(84, Math.min(98, Math.round(score)));
}

/* ---------------------------------------------------------------- */
/* Catalog matching helpers — reused by lib/matching.ts               */
/* ---------------------------------------------------------------- */

export const METAL_FAMILY_TO_TAG: Record<MetalFamily, Metal> = {
  gold: "Gold",
  "rose-gold": "Rose Gold",
  silver: "Silver",
  black: "Black",
};

export const STYLE_TO_TAG: Record<Style, StylePreference> = {
  minimal: "Minimal",
  classic: "Classic",
  "sport luxury": "Sport Luxury",
  vintage: "Vintage",
  modern: "Modern",
};

export const OCCASION_TO_TAG: Record<Occasion, CatalogOccasion> = {
  business: "Business",
  casual: "Casual",
  "formal event": "Formal Event",
  "date night": "Date Night",
  "everyday luxury": "Everyday Luxury",
};

/** Counts shared significant words between two attribute strings, e.g. "Champagne Gold" vs "Gold". */
export function wordOverlap(a: string, b: string): number {
  const aWords = new Set(a.toLowerCase().split(/\s+/));
  const bWords = b.toLowerCase().split(/\s+/);
  return bWords.filter((w) => aWords.has(w)).length;
}
