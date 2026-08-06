import { NextResponse } from "next/server";
import { getAllCollections, getProductsByCollection } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET() {
  const collections = await getAllCollections();
  const withCounts = await Promise.all(
    collections.map(async (collection) => ({
      ...collection,
      productCount: (await getProductsByCollection(collection.slug)).length,
    }))
  );
  return NextResponse.json({ collections: withCounts });
}
