import { CollectionsManager } from "@/components/admin/collections/collections-manager";
import { listCollectionsWithCounts } from "@/lib/admin/collections";

export const metadata = { title: "Collections — RAGO Admin" };

export default async function AdminCollectionsPage() {
  const collections = await listCollectionsWithCounts();
  return <CollectionsManager collections={collections} />;
}
