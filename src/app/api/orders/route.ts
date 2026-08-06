import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { generateOrderId } from "@/lib/orders";

export const runtime = "nodejs";

interface OrderItemPayload {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

interface CreateOrderBody {
  items: OrderItemPayload[];
  subtotal: number;
  shipping: {
    name: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

function parseBody(body: unknown): CreateOrderBody | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const items = b.items;
  const shipping = b.shipping as Record<string, unknown> | undefined;

  if (!Array.isArray(items) || items.length === 0 || !shipping) return null;

  const parsedItems: OrderItemPayload[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") return null;
    const i = item as Record<string, unknown>;
    if (
      typeof i.productId !== "string" ||
      typeof i.name !== "string" ||
      typeof i.quantity !== "number" ||
      typeof i.price !== "number"
    )
      return null;
    parsedItems.push({ productId: i.productId, name: i.name, quantity: i.quantity, price: i.price });
  }

  const requiredShippingFields = ["name", "email", "address", "city", "postalCode", "country"];
  for (const field of requiredShippingFields) {
    if (typeof shipping[field] !== "string" || !(shipping[field] as string).trim()) return null;
  }

  return {
    items: parsedItems,
    subtotal: typeof b.subtotal === "number" ? b.subtotal : parsedItems.reduce((s, i) => s + i.price * i.quantity, 0),
    shipping: shipping as CreateOrderBody["shipping"],
  };
}

/** Order history for the signed-in user. Guests keep localStorage-only history (lib/orders.ts). */
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

/**
 * Creates an order for whoever is checking out — signed-in users get
 * userId attached (so it shows up in their DB-backed order history);
 * guests still complete checkout, just without a linked account.
 */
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
      { error: "Expected { items, subtotal, shipping: {...} }." },
      { status: 400 }
    );
  }

  const session = await auth();

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderId(),
      userId: session?.user?.id ?? null,
      subtotalAmount: parsed.subtotal,
      shippingName: parsed.shipping.name,
      shippingEmail: parsed.shipping.email,
      shippingAddress: parsed.shipping.address,
      shippingCity: parsed.shipping.city,
      shippingPostalCode: parsed.shipping.postalCode,
      shippingCountry: parsed.shipping.country,
      items: {
        create: parsed.items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          priceAmount: i.price,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json({ order });
}
