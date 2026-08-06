import type { Occasion, StylePreference } from "@/lib/types";

export type { Occasion, StylePreference };

/**
 * Catalog types, modeled like a real e-commerce schema (products, brands,
 * collections, categories, inventory, pricing, images, reviews) even though
 * the data currently lives in JSON. Keeping the shape DB-ready means moving
 * to a real database later is a data-source swap, not a rewrite.
 */

export type Movement = "Automatic" | "Manual" | "Quartz";

export interface Brand {
  id: string;
  name: string;
  tagline: string;
  founded: number;
  heritage: string;
}

export interface Category {
  id: string;
  name: Occasion;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string;
  accent: string;
}

/** Placeholder art (WatchGlyph render) standing in for photography until real product shoots exist. */
export interface ProductVisual {
  accentColor: string;
  bgTone: "obsidian" | "champagne" | "graphite";
}

export interface ProductPricing {
  amount: number;
  currency: "USD";
  compareAt?: number;
}

export interface ProductInventory {
  sku: string;
  quantity: number;
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandId: string;
  brandName: string;
  collectionIds: string[];
  styleTags: StylePreference[];
  occasionTags: Occasion[];
  metal: string;
  caseMaterial: string;
  caseSize: string;
  dialColor: string;
  strapType: "Leather" | "Steel" | "Rubber" | "Fabric";
  strapColor: string;
  movement: Movement;
  waterResistance: string;
  personality: string[];
  pricing: ProductPricing;
  inventory: ProductInventory;
  visual: ProductVisual;
  description: string;
  craftsmanship: string;
  materials: string;
  perfectFor: string[];
  pairsWellWith: string[];
  rating: number;
  reviewCount: number;
}
