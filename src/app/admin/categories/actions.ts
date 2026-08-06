"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { slugify } from "@/lib/admin/slug";

export interface CategoryFormInput {
  name: string;
  icon: string;
  description: string;
  featured: boolean;
  parentId: string | null;
}

export async function createCategory(input: CategoryFormInput) {
  await requireAdmin();
  let id = slugify(input.name) || "category";
  let suffix = 1;
  while (await prisma.category.findUnique({ where: { id } })) {
    suffix += 1;
    id = `${slugify(input.name)}-${suffix}`;
  }
  await prisma.category.create({ data: { id, slug: id, ...input } });
  revalidatePath("/admin/categories");
}

export async function updateCategory(id: string, input: CategoryFormInput) {
  await requireAdmin();
  if (input.parentId === id) throw new Error("A category can't be its own parent.");
  await prisma.category.update({ where: { id }, data: input });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  const [productCount, childCount] = await Promise.all([
    prisma.product.count({ where: { categories: { some: { id } } } }),
    prisma.category.count({ where: { parentId: id } }),
  ]);
  if (productCount > 0) throw new Error(`Cannot delete — ${productCount} product(s) use this category.`);
  if (childCount > 0) throw new Error(`Cannot delete — ${childCount} subcategory(ies) depend on this category.`);
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}
