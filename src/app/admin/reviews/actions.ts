"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function setReviewStatus(id: string, status: "PENDING" | "APPROVED" | "REJECTED") {
  await requireAdmin();
  await prisma.review.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reviews");
}

export async function deleteReview(id: string) {
  await requireAdmin();
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/reviews");
}

export async function setReviewFeatured(id: string, featured: boolean) {
  await requireAdmin();
  await prisma.review.update({ where: { id }, data: { featured } });
  revalidatePath("/admin/reviews");
}

export async function replyToReview(id: string, reply: string) {
  await requireAdmin();
  await prisma.review.update({
    where: { id },
    data: { adminReply: reply || null, adminReplyAt: reply ? new Date() : null },
  });
  revalidatePath("/admin/reviews");
}
