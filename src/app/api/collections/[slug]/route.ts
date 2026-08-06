import { NextResponse } from "next/server";
import { getCollection, getProductsByCollection } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) {
    return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  }
  const products = await getProductsByCollection(slug);
  return NextResponse.json({ collection, products });
}
