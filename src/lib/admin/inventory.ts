import "server-only";
import { prisma } from "@/lib/db";
import { LOW_STOCK_THRESHOLD } from "./dashboard";

export { LOW_STOCK_THRESHOLD };

export interface InventoryFilters {
  q?: string;
  level?: "low" | "out";
}

export async function listInventory(filters: InventoryFilters) {
  return prisma.product.findMany({
    where: {
      ...(filters.q
        ? { OR: [{ name: { contains: filters.q, mode: "insensitive" } }, { sku: { contains: filters.q, mode: "insensitive" } }] }
        : {}),
      ...(filters.level === "low" ? { stockQuantity: { gt: 0, lte: LOW_STOCK_THRESHOLD } } : {}),
      ...(filters.level === "out" ? { stockQuantity: 0 } : {}),
    },
    include: { brand: true },
    orderBy: { stockQuantity: "asc" },
  });
}

export async function getInventoryHistory(productId: string, limit = 20) {
  return prisma.inventoryLog.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { admin: true },
  });
}
