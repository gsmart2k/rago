import { NextResponse } from "next/server";
import { getAllProducts, searchProducts } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const products = q ? await searchProducts(q) : await getAllProducts();
  return NextResponse.json({ products });
}
