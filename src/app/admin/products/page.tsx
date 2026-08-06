import Link from "next/link";
import { Plus, Package } from "lucide-react";
import { TableToolbar, FilterSelect } from "@/components/admin/ui/table-toolbar";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Pagination } from "@/components/admin/ui/pagination";
import { ProductsTable } from "@/components/admin/products/products-table";
import { listProducts, getProductFormReferenceData } from "@/lib/admin/products";

export const metadata = { title: "Products — RAGO Admin" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = params.page ? Number(params.page) : 1;

  const [{ products, total, totalPages }, { brands, categories }] = await Promise.all([
    listProducts({ q: params.q, status: params.status, brandId: params.brand, categoryId: params.category, sort: params.sort, page }),
    getProductFormReferenceData(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-ink">Products</h1>
          <p className="text-sm text-gray-soft mt-1">{total} total</p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gold text-obsidian hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Product
        </Link>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <TableToolbar
          searchPlaceholder="Search products, SKU…"
          defaultQuery={params.q}
          filters={
            <>
              <FilterSelect
                paramKey="status"
                label="All Statuses"
                value={params.status}
                options={[
                  { label: "Published", value: "PUBLISHED" },
                  { label: "Draft", value: "DRAFT" },
                  { label: "Archived", value: "ARCHIVED" },
                ]}
              />
              <FilterSelect
                paramKey="brand"
                label="All Brands"
                value={params.brand}
                options={brands.map((b) => ({ label: b.name, value: b.id }))}
              />
              <FilterSelect
                paramKey="category"
                label="All Categories"
                value={params.category}
                options={categories.map((c) => ({ label: c.name, value: c.id }))}
              />
              <FilterSelect
                paramKey="sort"
                label="Newest First"
                value={params.sort}
                options={[
                  { label: "Oldest First", value: "oldest" },
                  { label: "Price: Low to High", value: "price-asc" },
                  { label: "Price: High to Low", value: "price-desc" },
                  { label: "Name A–Z", value: "name-asc" },
                  { label: "Stock: Low to High", value: "stock" },
                ]}
              />
            </>
          }
        />

        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try adjusting your filters, or create a new product."
            action={
              <Link href="/admin/products/new" className="text-sm text-gold hover:text-champagne transition-colors">
                + New Product
              </Link>
            }
          />
        ) : (
          <>
            <ProductsTable products={products} />
            <Pagination page={page} totalPages={totalPages} basePath="/admin/products" searchParams={params} />
          </>
        )}
      </div>
    </div>
  );
}
