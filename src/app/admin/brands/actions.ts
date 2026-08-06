"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { slugify } from "@/lib/admin/slug";

export interface BrandFormInput {
  name: string;
  tagline: string;
  founded: number;
  heritage: string;
  logoUrl: string | null;
  active: boolean;
}

export async function createBrand(input: BrandFormInput) {
  await requireAdmin();
  let id = slugify(input.name) || "brand";
  let suffix = 1;
  while (await prisma.brand.findUnique({ where: { id } })) {
    suffix += 1;
    id = `${slugify(input.name)}-${suffix}`;
  }
  await prisma.brand.create({ data: { id, ...input } });
  revalidatePath("/admin/brands");
}

export async function updateBrand(id: string, input: BrandFormInput) {
  await requireAdmin();
  await prisma.brand.update({ where: { id }, data: input });
  revalidatePath("/admin/brands");
}

export async function deleteBrand(id: string) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) {
    throw new Error(`Cannot delete — ${count} product(s) still use this brand.`);
  }
  await prisma.brand.delete({ where: { id } });
  revalidatePath("/admin/brands");
}
