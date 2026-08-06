import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { getInventoryHistory } from "@/lib/admin/inventory";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const entries = await getInventoryHistory(id);
  return NextResponse.json({ entries });
}
