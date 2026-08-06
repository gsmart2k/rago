import "server-only";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import type {
  Brand,
  Category,
  Collection,
  Occasion,
  Product,
  ProductReview,
  StylePreference,
} from "./types";

/**
 * Prisma-backed catalog data access — the DB replacement for the old static
 * lib/catalog/*.ts arrays. Import this only from Server Components, Route
 * Handlers, and other server-only code (the `server-only` import above makes
 * an accidental client import a build-time error, since Prisma/pg can't run
 * in the browser). Client Components go through the fetch wrappers in
 * lib/catalog-client.ts instead, which call the API routes in
 * src/app/api/products, /collections, etc.
 *
 * Every mapper below returns the exact same `Product`/`Brand`/etc. shape
 * from ./types that the static catalog used to — so every existing
 * component that consumes these types is unaffected by the swap.
 */

const STYLE_TAG_LABEL: Record<string, StylePreference> = {
  MINIMAL: "Minimal",
  CLASSIC: "Classic",
  SPORT_LUXURY: "Sport Luxury",
  VINTAGE: "Vintage",
  MODERN: "Modern",
};

const STRAP_TYPE_LABEL: Record<string, Product["strapType"]> = {
  LEATHER: "Leather",
  STEEL: "Steel",
  RUBBER: "Rubber",
  FABRIC: "Fabric",
};

const MOVEMENT_LABEL: Record<string, Product["movement"]> = {
  AUTOMATIC: "Automatic",
  MANUAL: "Manual",
  QUARTZ: "Quartz",
};

const BG_TONE_LABEL: Record<string, Product["visual"]["bgTone"]> = {
  OBSIDIAN: "obsidian",
  CHAMPAGNE: "champagne",
  GRAPHITE: "graphite",
};

const productWithRelations = {
  include: {
    brand: true,
    collections: true,
    categories: true,
    relatedTo: true,
  },
} satisfies Prisma.ProductDefaultArgs;

type DbProductWithRelations = Prisma.ProductGetPayload<typeof productWithRelations>;

function mapProduct(p: DbProductWithRelations): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brandId: p.brandId,
    brandName: p.brand.name,
    collectionIds: p.collections.map((c) => c.id),
    styleTags: p.styleTags.map((tag) => STYLE_TAG_LABEL[tag]),
    occasionTags: p.categories.map((c) => c.name as Occasion),
    metal: p.metal,
    caseMaterial: p.caseMaterial,
    caseSize: p.caseSize,
    dialColor: p.dialColor,
    strapType: STRAP_TYPE_LABEL[p.strapType],
    strapColor: p.strapColor,
    movement: MOVEMENT_LABEL[p.movement],
    waterResistance: p.waterResistance,
    personality: p.personality,
    pricing: {
      amount: p.priceAmount,
      currency: p.currency as "USD",
      compareAt: p.compareAtAmount ?? undefined,
    },
    inventory: {
      sku: p.sku,
      quantity: p.stockQuantity,
      inStock: p.inStock,
    },
    visual: {
      accentColor: p.accentColor,
      bgTone: BG_TONE_LABEL[p.bgTone],
    },
    description: p.description,
    craftsmanship: p.craftsmanship,
    materials: p.materials,
    perfectFor: p.perfectFor,
    pairsWellWith: p.relatedTo.map((r) => r.id),
    rating: p.rating,
    reviewCount: p.reviewCount,
  };
}

function mapBrand(b: { id: string; name: string; tagline: string; founded: number; heritage: string }): Brand {
  return { id: b.id, name: b.name, tagline: b.tagline, founded: b.founded, heritage: b.heritage };
}

function mapCollection(c: {
  id: string;
  slug: string;
  name: string;
  description: string;
  accent: string;
}): Collection {
  return { id: c.id, slug: c.slug, name: c.name, description: c.description, accent: c.accent };
}

function mapCategory(c: { id: string; name: string }): Category {
  return { id: c.id, name: c.name as Occasion };
}

function mapReview(r: {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  createdAt: Date;
}): ProductReview {
  return {
    id: r.id,
    author: r.author,
    rating: r.rating,
    title: r.title,
    body: r.body,
    verified: r.verified,
    date: r.createdAt.toISOString(),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({ ...productWithRelations, orderBy: { name: "asc" } });
  return products.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const product = await prisma.product.findUnique({ where: { slug }, ...productWithRelations });
  return product ? mapProduct(product) : undefined;
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const product = await prisma.product.findUnique({ where: { id }, ...productWithRelations });
  return product ? mapProduct(product) : undefined;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const products = await prisma.product.findMany({ where: { id: { in: ids } }, ...productWithRelations });
  return products.map(mapProduct);
}

export async function getAllBrands(): Promise<Brand[]> {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });
  return brands.map(mapBrand);
}

export async function getBrand(brandId: string): Promise<Brand | undefined> {
  const brand = await prisma.brand.findUnique({ where: { id: brandId } });
  return brand ? mapBrand(brand) : undefined;
}

export async function getAllCollections(): Promise<Collection[]> {
  const collections = await prisma.collection.findMany({ orderBy: { name: "asc" } });
  return collections.map(mapCollection);
}

export async function getCollection(slug: string): Promise<Collection | undefined> {
  const collection = await prisma.collection.findUnique({ where: { slug } });
  return collection ? mapCollection(collection) : undefined;
}

export async function getProductsByCollection(collectionSlug: string): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { collections: { some: { slug: collectionSlug } } },
    ...productWithRelations,
  });
  return products.map(mapProduct);
}

export async function getAllCategories(): Promise<Category[]> {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return categories.map(mapCategory);
}

export async function getReviews(productId: string): Promise<ProductReview[]> {
  const reviews = await prisma.review.findMany({
    where: { productId, status: "APPROVED" },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return reviews.map(mapReview);
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  return getProductsByIds(product.pairsWellWith);
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { featured: true, inStock: true },
    ...productWithRelations,
    take: limit,
  });
  return products.map(mapProduct);
}

export async function getNewArrivals(limit = 4): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { newArrival: true },
    ...productWithRelations,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return products.map(mapProduct);
}

/** Same ranking BestSellers.tsx has always used (rating * reviewCount) — just computed against live DB rows now. */
export async function getBestSellers(limit = 4): Promise<Product[]> {
  const products = await getAllProducts();
  return [...products].sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount).slice(0, limit);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim();
  if (!q) return getAllProducts();
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
      ],
    },
    ...productWithRelations,
  });
  return products.map(mapProduct);
}
