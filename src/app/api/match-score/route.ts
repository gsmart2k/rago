import { NextResponse } from "next/server";
import { getAllProducts, getProductById } from "@/lib/catalog/server";
import { matchScoreForProduct } from "@/lib/matching";
import type { Occasion, OutfitInput, Style } from "@/lib/recommendation-engine";

export const runtime = "nodejs";

const OCCASIONS: Occasion[] = [
  "business",
  "casual",
  "formal event",
  "date night",
  "everyday luxury",
];

const STYLES: Style[] = ["minimal", "classic", "sport luxury", "vintage", "modern"];

function parseBody(body: unknown): { productId: string; outfit: OutfitInput } | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const productId = typeof b.productId === "string" ? b.productId.trim() : "";
  const outfit = b.outfit as Record<string, unknown> | undefined;
  if (!productId || !outfit) return null;

  const shirt = typeof outfit.shirt === "string" ? outfit.shirt.trim() : "";
  const pants = typeof outfit.pants === "string" ? outfit.pants.trim() : "";
  const shoes = typeof outfit.shoes === "string" ? outfit.shoes.trim() : "";
  const occasion = typeof outfit.occasion === "string" ? outfit.occasion.toLowerCase() : "";
  const style = typeof outfit.style === "string" ? outfit.style.toLowerCase() : "";

  if (!shirt || !pants || !shoes) return null;
  if (!OCCASIONS.includes(occasion as Occasion)) return null;
  if (!STYLES.includes(style as Style)) return null;

  return {
    productId,
    outfit: { shirt, pants, shoes, occasion: occasion as Occasion, style: style as Style },
  };
}

/** Personalized "AI Match Score" for a single product page, against a saved outfit. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseBody(body);
  if (!parsed) {
    return NextResponse.json(
      { error: "Expected { productId, outfit: { shirt, pants, shoes, occasion, style } }." },
      { status: 400 }
    );
  }

  const product = await getProductById(parsed.productId);
  if (!product) {
    return NextResponse.json({ error: "Unknown product." }, { status: 404 });
  }

  const catalog = await getAllProducts();
  const match = matchScoreForProduct(product, parsed.outfit, catalog);
  return NextResponse.json({ score: match.score, reason: match.reason });
}
