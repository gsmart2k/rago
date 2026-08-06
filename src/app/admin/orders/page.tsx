import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { TableToolbar, FilterSelect } from "@/components/admin/ui/table-toolbar";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Pagination } from "@/components/admin/ui/pagination";
import { priceLabel } from "@/lib/catalog";
import { listOrders } from "@/lib/admin/orders";

export const metadata = { title: "Orders — RAGO Admin" };

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = params.page ? Number(params.page) : 1;
  const { orders, total, totalPages } = await listOrders({ q: params.q, status: params.status, page });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Orders</h1>
        <p className="text-sm text-gray-soft mt-1">{total} total</p>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <TableToolbar
          searchPlaceholder="Search order #, customer…"
          defaultQuery={params.q}
          filters={
            <FilterSelect
              paramKey="status"
              label="All Statuses"
              value={params.status}
              options={[
                { label: "Pending", value: "PENDING" },
                { label: "Paid", value: "PAID" },
                { label: "Fulfilled", value: "FULFILLED" },
                { label: "Cancelled", value: "CANCELLED" },
                { label: "Refunded", value: "REFUNDED" },
              ]}
            />
          }
        />

        {orders.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="No orders found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Order</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Customer</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Items</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Total</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-ink/[0.02] transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/admin/orders/${order.id}`} className="text-ink hover:text-gold transition-colors">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-gray-soft">
                        {order.shippingName}
                        {order.user && <span className="text-xs text-gray-soft/70 block">{order.user.email}</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-soft">{order.items.length}</td>
                      <td className="px-4 py-3 text-ink">{priceLabel(order.subtotalAmount)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-gray-soft">{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} basePath="/admin/orders" searchParams={params} />
          </>
        )}
      </div>
    </div>
  );
}
