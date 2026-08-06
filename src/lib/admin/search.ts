import "server-only";
import { prisma } from "@/lib/db";

export async function globalSearch(q: string) {
  if (!q.trim()) {
    return { products: [], orders: [], customers: [], brands: [], collections: [] };
  }

  const [products, orders, customers, brands, collections] = await Promise.all([
    prisma.product.findMany({
      where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] },
      take: 5,
    }),
    prisma.order.findMany({
      where: { OR: [{ orderNumber: { contains: q, mode: "insensitive" } }, { shippingName: { contains: q, mode: "insensitive" } }] },
      take: 5,
    }),
    prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }],
      },
      take: 5,
    }),
    prisma.brand.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 5 }),
    prisma.collection.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 5 }),
  ]);

  return { products, orders, customers, brands, collections };
}
