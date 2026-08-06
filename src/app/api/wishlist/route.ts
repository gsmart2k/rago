import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const items = await prisma.wishlistItem.findMany({ where: { userId: session.user.id } });
  return NextResponse.json({ productIds: items.map((i) => i.productId) });
}

function parseIds(body: unknown): string[] | null {
  if (!body || typeof body !== "object") return null;
  const ids = (body as Record<string, unknown>).productIds;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) return null;
  return ids;
}

/** Full-replace sync: the client sends its current wishlist, this becomes the server record. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const productIds = parseIds(body);
  if (!productIds) {
    return NextResponse.json({ error: "Expected { productIds: string[] }." }, { status: 400 });
  }

  const userId = session.user.id;
  await prisma.$transaction([
    prisma.wishlistItem.deleteMany({ where: { userId } }),
    ...(productIds.length > 0
      ? [
          prisma.wishlistItem.createMany({
            data: productIds.map((productId) => ({ userId, productId })),
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ ok: true });
}
