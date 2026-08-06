"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { uniqueSlug } from "@/lib/admin/products";
import {
  STYLE_LABEL_TO_ENUM,
  STRAP_LABEL_TO_ENUM,
  MOVEMENT_LABEL_TO_ENUM,
  BG_TONE_LABEL_TO_ENUM,
} from "@/lib/admin/enum-maps";
import type { StylePreference, StrapType, Movement, VisualTone } from "@/generated/prisma/client";
import { ProductStatus } from "@/generated/prisma/client";

export interface ProductFormInput {
  name: string;
  slug: string;
  brandId: string;
  collectionIds: string[];
  categoryIds: string[];
  styleTags: string[];
  metal: string;
  caseMaterial: string;
  caseSize: string;
  dialColor: string;
  strapType: string;
  strapColor: string;
  movement: string;
  waterResistance: string;
  personality: string[];
  priceAmount: number;
  currency: string;
  compareAtAmount: number | null;
  sku: string;
  stockQuantity: number;
  inStock: boolean;
  accentColor: string;
  bgTone: string;
  description: string;
  craftsmanship: string;
  materials: string;
  perfectFor: string[];
  seoTitle: string;
  seoDescription: string;
  status: string;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  images: { url: string; alt: string }[];
}

/** Scalar fields shared by create/update — relation fields (collections/categories/images)
 * differ between `connect` (create) and `set` (update), so callers add those separately. */
function toPrismaData(input: ProductFormInput) {
  return {
    name: input.name,
    brandId: input.brandId,
    styleTags: input.styleTags
      .map((t) => STYLE_LABEL_TO_ENUM[t] as StylePreference)
      .filter(Boolean),
    metal: input.metal,
    caseMaterial: input.caseMaterial,
    caseSize: input.caseSize,
    dialColor: input.dialColor,
    strapType: (STRAP_LABEL_TO_ENUM[input.strapType] as StrapType) ?? "LEATHER",
    strapColor: input.strapColor,
    movement: (MOVEMENT_LABEL_TO_ENUM[input.movement] as Movement) ?? "AUTOMATIC",
    waterResistance: input.waterResistance,
    personality: input.personality,
    priceAmount: input.priceAmount,
    currency: input.currency || "USD",
    compareAtAmount: input.compareAtAmount,
    sku: input.sku,
    stockQuantity: input.stockQuantity,
    inStock: input.inStock,
    accentColor: input.accentColor || "#C6A15B",
    bgTone: (BG_TONE_LABEL_TO_ENUM[input.bgTone] as VisualTone) ?? "OBSIDIAN",
    description: input.description,
    craftsmanship: input.craftsmanship,
    materials: input.materials,
    perfectFor: input.perfectFor,
    seoTitle: input.seoTitle || null,
    seoDescription: input.seoDescription || null,
    status: (ProductStatus[input.status as keyof typeof ProductStatus] ?? ProductStatus.DRAFT),
    featured: input.featured,
    newArrival: input.newArrival,
    bestSeller: input.bestSeller,
  };
}

export async function createProduct(input: ProductFormInput): Promise<{ id: string } | { error: string }> {
  await requireAdmin();

  const skuTaken = await prisma.product.findUnique({ where: { sku: input.sku } });
  if (skuTaken) return { error: "That SKU is already in use." };

  // id mirrors slug, per the schema.prisma header note on catalog entity ids.
  const slug = await uniqueSlug(input.slug || input.name);

  const product = await prisma.product.create({
    data: {
      id: slug,
      slug,
      ...toPrismaData(input),
      collections: { connect: input.collectionIds.map((id) => ({ id })) },
      categories: { connect: input.categoryIds.map((id) => ({ id })) },
      images: { create: input.images.map((img, i) => ({ url: img.url, alt: img.alt, position: i })) },
    },
  });

  revalidatePath("/admin/products");
  redirect(`/admin/products/${product.id}`);
}

export async function updateProduct(
  id: string,
  input: ProductFormInput
): Promise<{ ok: true } | { error: string }> {
  await requireAdmin();

  const skuTaken = await prisma.product.findFirst({ where: { sku: input.sku, NOT: { id } } });
  if (skuTaken) return { error: "That SKU is already in use." };

  const slug = await uniqueSlug(input.slug || input.name, id);

  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId: id } }),
    prisma.product.update({
      where: { id },
      data: {
        slug,
        ...toPrismaData(input),
        collections: { set: input.collectionIds.map((id) => ({ id })) },
        categories: { set: input.categoryIds.map((id) => ({ id })) },
        images: { create: input.images.map((img, i) => ({ url: img.url, alt: img.alt, position: i })) },
      },
    }),
  ]);

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  return { ok: true };
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
}

export async function duplicateProduct(id: string) {
  await requireAdmin();
  const original = await prisma.product.findUnique({ where: { id }, include: { images: true } });
  if (!original) return;

  const newSlug = await uniqueSlug(`${original.slug}-copy`);
  const { id: _id, slug: _slug, createdAt, updatedAt, sku, ...rest } = original;
  void _id;
  void _slug;
  void createdAt;
  void updatedAt;

  await prisma.product.create({
    data: {
      id: newSlug,
      slug: newSlug,
      name: `${original.name} (Copy)`,
      sku: `${sku}-COPY-${Date.now().toString(36).toUpperCase()}`,
      brandId: rest.brandId,
      metal: rest.metal,
      caseMaterial: rest.caseMaterial,
      caseSize: rest.caseSize,
      dialColor: rest.dialColor,
      strapType: rest.strapType,
      strapColor: rest.strapColor,
      movement: rest.movement,
      waterResistance: rest.waterResistance,
      personality: rest.personality,
      styleTags: rest.styleTags,
      priceAmount: rest.priceAmount,
      currency: rest.currency,
      compareAtAmount: rest.compareAtAmount,
      stockQuantity: rest.stockQuantity,
      inStock: rest.inStock,
      accentColor: rest.accentColor,
      bgTone: rest.bgTone,
      description: rest.description,
      craftsmanship: rest.craftsmanship,
      materials: rest.materials,
      perfectFor: rest.perfectFor,
      seoTitle: rest.seoTitle,
      seoDescription: rest.seoDescription,
      status: ProductStatus.DRAFT,
      featured: false,
      newArrival: false,
      bestSeller: false,
      images: { create: original.images.map((img, i) => ({ url: img.url, alt: img.alt, position: i })) },
    },
  });

  revalidatePath("/admin/products");
}

export async function setProductStatus(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
  await requireAdmin();
  await prisma.product.update({ where: { id }, data: { status } });
  revalidatePath("/admin/products");
}

export async function toggleProductFlag(id: string, flag: "featured" | "newArrival" | "bestSeller", value: boolean) {
  await requireAdmin();
  await prisma.product.update({ where: { id }, data: { [flag]: value } });
  revalidatePath("/admin/products");
}

export async function bulkDeleteProducts(ids: string[]) {
  await requireAdmin();
  await prisma.product.deleteMany({ where: { id: { in: ids } } });
  revalidatePath("/admin/products");
}

export async function bulkSetStatus(ids: string[], status: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
  await requireAdmin();
  await prisma.product.updateMany({ where: { id: { in: ids } }, data: { status } });
  revalidatePath("/admin/products");
}
