"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";

export async function setCustomerDisabled(id: string, disabled: boolean) {
  await requireAdmin();
  await prisma.user.update({ where: { id }, data: { disabled } });
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}`);
}
