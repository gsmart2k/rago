import { BrandsManager } from "@/components/admin/brands/brands-manager";
import { listBrandsWithCounts } from "@/lib/admin/brands";

export const metadata = { title: "Brands — RAGO Admin" };

export default async function AdminBrandsPage() {
  const brands = await listBrandsWithCounts();
  return <BrandsManager brands={brands} />;
}
