import Link from "next/link";
import { Users } from "lucide-react";
import { TableToolbar } from "@/components/admin/ui/table-toolbar";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Pagination } from "@/components/admin/ui/pagination";
import { priceLabel } from "@/lib/catalog";
import { listCustomers } from "@/lib/admin/customers";

export const metadata = { title: "Customers — RAGO Admin" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminCustomersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = params.page ? Number(params.page) : 1;
  const { customers, total, totalPages } = await listCustomers({ q: params.q, page });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Customers</h1>
        <p className="text-sm text-gray-soft mt-1">{total} total</p>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <TableToolbar searchPlaceholder="Search name or email…" defaultQuery={params.q} />

        {customers.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Customer</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Orders</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Total Spent</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Wishlist</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Joined</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-ink/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/admin/customers/${c.id}`} className="text-ink hover:text-gold transition-colors">
                          {c.name ?? c.email}
                        </Link>
                        <span className="text-xs text-gray-soft block">{c.email}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-soft">{c._count.orders}</td>
                      <td className="px-4 py-3 text-ink">{priceLabel(c.totalSpent)}</td>
                      <td className="px-4 py-3 text-gray-soft">{c._count.wishlistItems}</td>
                      <td className="px-4 py-3 text-gray-soft">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <span className={c.disabled ? "text-xs text-red-400" : "text-xs text-emerald-400"}>
                          {c.disabled ? "Disabled" : "Active"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} basePath="/admin/customers" searchParams={params} />
          </>
        )}
      </div>
    </div>
  );
}
