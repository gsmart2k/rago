import "server-only";
import { prisma } from "@/lib/db";
import { uniqueSlug } from "./products";

export async function listImportJobs(limit = 15) {
  return prisma.importJob.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { createdBy: true },
  });
}

/** Existing SKUs/slugs already in the catalog, for client/server duplicate checks. */
export async function getExistingSkusAndSlugs() {
  const products = await prisma.product.findMany({ select: { sku: true, slug: true } });
  return {
    skus: new Set(products.map((p) => p.sku.toUpperCase())),
    slugs: new Set(products.map((p) => p.slug)),
  };
}

export async function resolveBrandsAndCategories() {
  const [brands, categories, collections] = await Promise.all([
    prisma.brand.findMany({ select: { id: true, name: true } }),
    prisma.category.findMany({ select: { id: true, name: true } }),
    prisma.collection.findMany({ select: { id: true, name: true } }),
  ]);
  return { brands, categories, collections };
}

export { uniqueSlug };
