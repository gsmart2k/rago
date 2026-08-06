import "server-only";
import { prisma } from "@/lib/db";

export const LOW_STOCK_THRESHOLD = 5;

export async function getDashboardStats() {
  const [totalProducts, activeOrders, totalCustomers, lowStock, outOfStock, revenueAgg] = await Promise.all([
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "PAID"] } } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { stockQuantity: { gt: 0, lte: LOW_STOCK_THRESHOLD } } }),
    prisma.product.count({ where: { stockQuantity: 0 } }),
    prisma.order.aggregate({
      _sum: { subtotalAmount: true },
      where: { status: { in: ["PAID", "FULFILLED"] } },
    }),
  ]);

  return {
    totalProducts,
    activeOrders,
    totalCustomers,
    lowStock,
    outOfStock,
    revenue: revenueAgg._sum.subtotalAmount ?? 0,
  };
}

export async function getRecentOrders(limit = 5) {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { items: true },
  });
}

export async function getRecentCustomers(limit = 5) {
  return prisma.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { _count: { select: { orders: true } } },
  });
}

export async function getTopSellingProducts(limit = 5) {
  const grouped = await prisma.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });
  if (grouped.length === 0) return [];

  const products = await prisma.product.findMany({ where: { id: { in: grouped.map((g) => g.productId) } } });
  return grouped
    .map((g) => ({ product: products.find((p) => p.id === g.productId), sold: g._sum.quantity ?? 0 }))
    .filter((x): x is { product: NonNullable<typeof x.product>; sold: number } => Boolean(x.product));
}

export async function getRecentReviews(limit = 5) {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { product: true },
  });
}

export async function getInventoryAlerts(limit = 8) {
  return prisma.product.findMany({
    where: { stockQuantity: { lte: LOW_STOCK_THRESHOLD } },
    orderBy: { stockQuantity: "asc" },
    take: limit,
  });
}
