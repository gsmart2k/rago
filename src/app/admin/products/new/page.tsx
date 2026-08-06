import { ProductForm } from "@/components/admin/products/product-form";
import { getProductFormReferenceData } from "@/lib/admin/products";
import type { ProductFormInput } from "@/app/admin/products/actions";

export const metadata = { title: "New Product — RAGO Admin" };

const EMPTY_FORM: ProductFormInput = {
  name: "",
  slug: "",
  brandId: "",
  collectionIds: [],
  categoryIds: [],
  styleTags: [],
  metal: "",
  caseMaterial: "",
  caseSize: "",
  dialColor: "",
  strapType: "Leather",
  strapColor: "",
  movement: "Automatic",
  waterResistance: "",
  personality: [],
  priceAmount: 0,
  currency: "USD",
  compareAtAmount: null,
  sku: "",
  stockQuantity: 0,
  inStock: true,
  accentColor: "#C6A15B",
  bgTone: "obsidian",
  description: "",
  craftsmanship: "",
  materials: "",
  perfectFor: [],
  seoTitle: "",
  seoDescription: "",
  status: "DRAFT",
  featured: false,
  newArrival: false,
  bestSeller: false,
  images: [],
};

export default async function NewProductPage() {
  const { brands, categories, collections } = await getProductFormReferenceData();

  return (
    <ProductForm mode="create" initial={EMPTY_FORM} brands={brands} categories={categories} collections={collections} />
  );
}
