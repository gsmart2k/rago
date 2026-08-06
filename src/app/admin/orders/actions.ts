"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function updateOrderStatus(id: string, status: "PENDING" | "PAID" | "FULFILLED" | "CANCELLED") {
  await requireAdmin();
  await prisma.order.update({ where: { id }, data: { status } });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function setTrackingNumber(id: string, trackingNumber: string) {
  await requireAdmin();
  await prisma.order.update({ where: { id }, data: { trackingNumber: trackingNumber || null } });
  revalidatePath(`/admin/orders/${id}`);
}

export async function cancelOrder(id: string) {
  await requireAdmin();
  await prisma.order.update({ where: { id }, data: { status: "CANCELLED" } });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

/**
 * Refund placeholder — records the refund on the order (status, amount,
 * reason) without touching any real payment provider, since no payment
 * gateway is integrated yet (see checkout's own "demo checkout" notice).
 */
export async function refundOrder(id: string, amount: number, reason: string) {
  await requireAdmin();
  await prisma.order.update({
    where: { id },
    data: { status: "REFUNDED", refundedAmount: amount, refundReason: reason, refundedAt: new Date() },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}
