import { NextResponse } from "next/server";
import { getAllCategories } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET() {
  const categories = await getAllCategories();
  return NextResponse.json({ categories });
}
