import { NextResponse } from "next/server";
import { getAllBrands } from "@/lib/catalog/server";

export const runtime = "nodejs";

export async function GET() {
  const brands = await getAllBrands();
  return NextResponse.json({ brands });
}
