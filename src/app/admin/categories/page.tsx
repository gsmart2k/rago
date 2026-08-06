import { CategoriesManager } from "@/components/admin/categories/categories-manager";
import { listCategoriesWithCounts } from "@/lib/admin/categories";

export const metadata = { title: "Categories — RAGO Admin" };

export default async function AdminCategoriesPage() {
  const categories = await listCategoriesWithCounts();
  return <CategoriesManager categories={categories} />;
}
