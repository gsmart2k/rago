import "server-only";
import { prisma } from "@/lib/db";

export async function listBrandsWithCounts() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return brands;
}
