import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { slugify } from "./slug";

export const PAGE_SIZE = 20;

export interface ProductListFilters {
  q?: string;
  status?: string;
  brandId?: string;
  categoryId?: string;
  sort?: string;
  page?: number;
}

const SORT_MAP: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  "price-asc": { priceAmount: "asc" },
  "price-desc": { priceAmount: "desc" },
  "name-asc": { name: "asc" },
  stock: { stockQuantity: "asc" },
};

export async function listProducts(filters: ProductListFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.ProductWhereInput = {
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { sku: { contains: filters.q, mode: "insensitive" } },
            { slug: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(filters.status ? { status: filters.status as Prisma.EnumProductStatusFilter["equals"] } : {}),
    ...(filters.brandId ? { brandId: filters.brandId } : {}),
    ...(filters.categoryId ? { categories: { some: { id: filters.categoryId } } } : {}),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { brand: true, images: { orderBy: { position: "asc" }, take: 1 } },
      orderBy: SORT_MAP[filters.sort ?? "newest"] ?? SORT_MAP.newest,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)), page };
}

export async function getProductForEdit(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      collections: true,
      categories: true,
    },
  });
}

export async function getProductFormReferenceData() {
  const [brands, categories, collections] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.collection.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { brands, categories, collections };
}

export async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base) || "product";
  let suffix = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
}
