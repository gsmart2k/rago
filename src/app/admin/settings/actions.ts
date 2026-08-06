"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { requireSuperAdmin } from "@/lib/admin/guard";

export interface StoreSettingsInput {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  currency: string;
  flatShippingRate: number;
  freeShippingOver: number | null;
  taxRatePercent: number;
  supportEmail: string;
  aiRecommendations: boolean;
}

export async function updateStoreSettings(input: StoreSettingsInput) {
  await requireSuperAdmin();
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default", ...input },
    update: input,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/admin/settings/shipping");
  revalidatePath("/admin/settings/tax");
  revalidatePath("/admin/settings/email");
  revalidatePath("/admin/settings/ai");
}

type StaffRole = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "SUPPORT";

export async function updateUserRole(userId: string, role: StaffRole) {
  const session = await requireSuperAdmin();
  if (session.user.id === userId && role !== "SUPER_ADMIN") {
    throw new Error("You can't remove your own Super Admin role.");
  }
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin/settings/users");
}

export async function createStaffUser(input: { name: string; email: string; password: string; role: StaffRole }) {
  await requireSuperAdmin();
  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) throw new Error("A user with that email already exists.");

  const passwordHash = await bcrypt.hash(input.password, 12);
  await prisma.user.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      password: passwordHash,
      role: input.role,
    },
  });
  revalidatePath("/admin/settings/users");
}

export async function removeStaffUser(userId: string) {
  const session = await requireSuperAdmin();
  if (session.user.id === userId) throw new Error("You can't remove your own account.");
  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/admin/settings/users");
}
