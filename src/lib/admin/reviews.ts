import "server-only";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const REVIEWS_PAGE_SIZE = 20;

export async function listReviews(filters: { q?: string; status?: string; page?: number }) {
  const page = Math.max(1, filters.page ?? 1);
  const where: Prisma.ReviewWhereInput = {
    ...(filters.q
      ? {
          OR: [
            { author: { contains: filters.q, mode: "insensitive" } },
            { title: { contains: filters.q, mode: "insensitive" } },
            { body: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(filters.status ? { status: filters.status as Prisma.EnumReviewStatusFilter["equals"] } : {}),
  };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: { product: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * REVIEWS_PAGE_SIZE,
      take: REVIEWS_PAGE_SIZE,
    }),
    prisma.review.count({ where }),
  ]);

  return { reviews, total, totalPages: Math.max(1, Math.ceil(total / REVIEWS_PAGE_SIZE)), page };
}
