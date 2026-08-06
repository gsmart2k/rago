import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/products/product-form";
import { getProductForEdit, getProductFormReferenceData } from "@/lib/admin/products";
import {
  STYLE_ENUM_TO_LABEL,
  STRAP_ENUM_TO_LABEL,
  MOVEMENT_ENUM_TO_LABEL,
  BG_TONE_ENUM_TO_LABEL,
} from "@/lib/admin/enum-maps";
import type { ProductFormInput } from "@/app/admin/products/actions";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, { brands, categories, collections }] = await Promise.all([
    getProductForEdit(id),
    getProductFormReferenceData(),
  ]);

  if (!product) notFound();

  const initial: ProductFormInput = {
    name: product.name,
    slug: product.slug,
    brandId: product.brandId,
    collectionIds: product.collections.map((c) => c.id),
    categoryIds: product.categories.map((c) => c.id),
    styleTags: product.styleTags.map((t) => STYLE_ENUM_TO_LABEL[t] ?? t),
    metal: product.metal,
    caseMaterial: product.caseMaterial,
    caseSize: product.caseSize,
    dialColor: product.dialColor,
    strapType: STRAP_ENUM_TO_LABEL[product.strapType] ?? "Leather",
    strapColor: product.strapColor,
    movement: MOVEMENT_ENUM_TO_LABEL[product.movement] ?? "Automatic",
    waterResistance: product.waterResistance,
    personality: product.personality,
    priceAmount: product.priceAmount,
    currency: product.currency,
    compareAtAmount: product.compareAtAmount,
    sku: product.sku,
    stockQuantity: product.stockQuantity,
    inStock: product.inStock,
    accentColor: product.accentColor,
    bgTone: BG_TONE_ENUM_TO_LABEL[product.bgTone] ?? "obsidian",
    description: product.description,
    craftsmanship: product.craftsmanship,
    materials: product.materials,
    perfectFor: product.perfectFor,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    status: product.status,
    featured: product.featured,
    newArrival: product.newArrival,
    bestSeller: product.bestSeller,
    images: product.images.map((img) => ({ url: img.url, alt: img.alt ?? "" })),
  };

  return (
    <ProductForm
      mode="edit"
      productId={product.id}
      initial={initial}
      brands={brands}
      categories={categories}
      collections={collections}
    />
  );
}
