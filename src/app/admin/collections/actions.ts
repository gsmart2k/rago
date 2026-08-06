"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { slugify } from "@/lib/admin/slug";

export interface CollectionFormInput {
  name: string;
  description: string;
  accent: string;
  featured: boolean;
}

export async function createCollection(input: CollectionFormInput) {
  await requireAdmin();
  let id = slugify(input.name) || "collection";
  let suffix = 1;
  while (await prisma.collection.findUnique({ where: { id } })) {
    suffix += 1;
    id = `${slugify(input.name)}-${suffix}`;
  }
  await prisma.collection.create({ data: { id, slug: id, ...input } });
  revalidatePath("/admin/collections");
}

export async function updateCollection(id: string, input: CollectionFormInput) {
  await requireAdmin();
  await prisma.collection.update({ where: { id }, data: input });
  revalidatePath("/admin/collections");
}

export async function deleteCollection(id: string) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { collections: { some: { id } } } });
  if (count > 0) throw new Error(`Cannot delete — ${count} product(s) use this collection.`);
  await prisma.collection.delete({ where: { id } });
  revalidatePath("/admin/collections");
}
