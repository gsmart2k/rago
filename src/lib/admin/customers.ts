import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const CUSTOMERS_PAGE_SIZE = 20;

export async function listCustomers(filters: { q?: string; page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(filters.q
      ? { OR: [{ name: { contains: filters.q, mode: "insensitive" } }, { email: { contains: filters.q, mode: "insensitive" } }] }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * CUSTOMERS_PAGE_SIZE,
      take: CUSTOMERS_PAGE_SIZE,
      include: {
        orders: { select: { subtotalAmount: true } },
        _count: { select: { orders: true, wishlistItems: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const customers = users.map((u) => ({
    ...u,
    totalSpent: u.orders.reduce((sum, o) => sum + o.subtotalAmount, 0),
  }));

  return { customers, total, totalPages: Math.max(1, Math.ceil(total / CUSTOMERS_PAGE_SIZE)), page };
}

export async function getCustomerDetail(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: { include: { items: true }, orderBy: { createdAt: "desc" } },
      wishlistItems: { include: { product: true } },
      _count: { select: { orders: true, wishlistItems: true } },
    },
  });
  if (!user) return null;

  const totalSpent = user.orders.reduce((sum, o) => sum + o.subtotalAmount, 0);
  return { ...user, totalSpent };
}
