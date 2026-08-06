import { Boxes } from "lucide-react";
import { TableToolbar, FilterSelect } from "@/components/admin/ui/table-toolbar";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { InventoryTable } from "@/components/admin/inventory/inventory-table";
import { listInventory } from "@/lib/admin/inventory";

export const metadata = { title: "Inventory — RAGO Admin" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminInventoryPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const level = params.level === "low" || params.level === "out" ? params.level : undefined;
  const products = await listInventory({ q: params.q, level });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Inventory</h1>
        <p className="text-sm text-gray-soft mt-1">{products.length} products</p>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <TableToolbar
          searchPlaceholder="Search by name or SKU…"
          defaultQuery={params.q}
          filters={
            <FilterSelect
              paramKey="level"
              label="All Stock Levels"
              value={params.level}
              options={[
                { label: "Low Stock", value: "low" },
                { label: "Out of Stock", value: "out" },
              ]}
            />
          }
        />
        {products.length === 0 ? (
          <EmptyState icon={Boxes} title="No products match" />
        ) : (
          <InventoryTable products={products} />
        )}
      </div>
    </div>
  );
}
