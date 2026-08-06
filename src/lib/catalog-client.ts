import type { Product } from "./catalog/types";

/**
 * Client-safe data access — thin fetch wrappers over the API routes in
 * src/app/api/. Prisma/pg can't run in the browser, so Client Components
 * never import lib/catalog/server.ts directly; they come through here
 * instead. Server Components should keep using lib/catalog/server.ts
 * directly (no network hop needed).
 */

export async function fetchAllProducts(): Promise<Product[]> {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error(`/api/products responded ${res.status}`);
  const data = (await res.json()) as { products: Product[] };
  return data.products;
}

export async function fetchMatchScore(
  productId: string,
  outfit: { shirt: string; pants: string; shoes: string; occasion: string; style: string }
): Promise<{ score: number; reason: string } | null> {
  try {
    const res = await fetch("/api/match-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, outfit }),
    });
    if (!res.ok) return null;
    return (await res.json()) as { score: number; reason: string };
  } catch {
    return null;
  }
}
