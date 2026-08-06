import { NextResponse } from "next/server";
import { getBrand, getProductBySlug, getRelatedProducts, getReviews } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const [brand, reviews, related] = await Promise.all([
    getBrand(product.brandId),
    getReviews(product.id),
    getRelatedProducts(product),
  ]);

  return NextResponse.json({ product, brand, reviews, related });
}
