import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export interface CartLinePayload {
  productId: string;
  quantity: number;
  savedForLater: boolean;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const items = await prisma.cartItem.findMany({ where: { userId: session.user.id } });
  const lines: CartLinePayload[] = items.map((i) => ({
    productId: i.productId,
    quantity: i.quantity,
    savedForLater: i.savedForLater,
  }));
  return NextResponse.json({ lines });
}

function parseLines(body: unknown): CartLinePayload[] | null {
  if (!body || typeof body !== "object") return null;
  const lines = (body as Record<string, unknown>).lines;
  if (!Array.isArray(lines)) return null;

  const parsed: CartLinePayload[] = [];
  for (const line of lines) {
    if (!line || typeof line !== "object") return null;
    const l = line as Record<string, unknown>;
    if (typeof l.productId !== "string" || typeof l.quantity !== "number") return null;
    parsed.push({
      productId: l.productId,
      quantity: Math.max(1, Math.round(l.quantity)),
      savedForLater: Boolean(l.savedForLater),
    });
  }
  return parsed;
}

/** Full-replace sync: the client sends its current cart state, this becomes the server record. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const lines = parseLines(body);
  if (!lines) {
    return NextResponse.json(
      { error: "Expected { lines: [{ productId, quantity, savedForLater }] }." },
      { status: 400 }
    );
  }

  const userId = session.user.id;
  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { userId } }),
    ...(lines.length > 0
      ? [
          prisma.cartItem.createMany({
            data: lines.map((l) => ({ userId, ...l })),
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ ok: true });
}
