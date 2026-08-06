"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function adjustStock(productId: string, delta: number, reason: string) {
  const session = await requireAdmin();

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error("Product not found.");

  const newQuantity = Math.max(0, product.stockQuantity + delta);
  const appliedDelta = newQuantity - product.stockQuantity;

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: newQuantity, inStock: newQuantity > 0 },
    }),
    prisma.inventoryLog.create({
      data: {
        productId,
        delta: appliedDelta,
        previousQuantity: product.stockQuantity,
        newQuantity,
        reason: reason || (appliedDelta >= 0 ? "Manual restock" : "Manual adjustment"),
        adminId: session.user.id,
      },
    }),
  ]);

  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");
}
