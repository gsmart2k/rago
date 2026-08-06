import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const ORDERS_PAGE_SIZE = 20;

export interface OrderListFilters {
  q?: string;
  status?: string;
  page?: number;
}

export async function listOrders(filters: OrderListFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.OrderWhereInput = {
    ...(filters.q
      ? {
          OR: [
            { orderNumber: { contains: filters.q, mode: "insensitive" } },
            { shippingName: { contains: filters.q, mode: "insensitive" } },
            { shippingEmail: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(filters.status ? { status: filters.status as Prisma.EnumOrderStatusFilter["equals"] } : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ORDERS_PAGE_SIZE,
      take: ORDERS_PAGE_SIZE,
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, totalPages: Math.max(1, Math.ceil(total / ORDERS_PAGE_SIZE)), page };
}

export async function getOrderDetail(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, user: true },
  });
}
