import "server-only";
import { prisma } from "@/lib/db";

export async function listCollectionsWithCounts() {
  return prisma.collection.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}
