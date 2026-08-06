import "server-only";
import { prisma } from "@/lib/db";

export async function listCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } }, parent: true },
  });
}
