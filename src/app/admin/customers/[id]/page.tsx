import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { CustomerStatusToggle } from "@/components/admin/customers/customer-status-toggle";
import { priceLabel } from "@/lib/catalog";
import { getCustomerDetail } from "@/lib/admin/customers";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCustomerDetail(id);
  if (!customer) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-ink">{customer.name ?? customer.email}</h1>
          <p className="text-sm text-gray-soft mt-1">{customer.email}</p>
        </div>
        <CustomerStatusToggle id={customer.id} disabled={customer.disabled} />
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <StatBox label="Orders" value={String(customer._count.orders)} />
        <StatBox label="Total Spent" value={priceLabel(customer.totalSpent)} />
        <StatBox label="Wishlist" value={String(customer._count.wishlistItems)} />
        <StatBox label="Joined" value={new Date(customer.createdAt).toLocaleDateString()} />
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <div className="px-4 py-3 border-b border-ink/10">
          <h2 className="text-sm text-ink">Order History</h2>
        </div>
        {customer.orders.length === 0 ? (
          <p className="text-sm text-gray-soft px-4 py-6">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-ink/5">
            {customer.orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between px-4 py-3">
                <Link href={`/admin/orders/${order.id}`} className="text-sm text-ink hover:text-gold transition-colors">
                  {order.orderNumber}
                </Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-soft">{priceLabel(order.subtotalAmount)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <div className="px-4 py-3 border-b border-ink/10">
          <h2 className="text-sm text-ink">Wishlist</h2>
        </div>
        {customer.wishlistItems.length === 0 ? (
          <p className="text-sm text-gray-soft px-4 py-6">No items saved.</p>
        ) : (
          <ul className="divide-y divide-ink/5">
            {customer.wishlistItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between px-4 py-3">
                <Link href={`/admin/products/${item.product.id}`} className="text-sm text-ink hover:text-gold transition-colors">
                  {item.product.name}
                </Link>
                <span className="text-sm text-gray-soft">{priceLabel(item.product.priceAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-4">
      <p className="text-xs text-gray-soft">{label}</p>
      <p className="mt-2 text-lg text-ink">{value}</p>
    </div>
  );
}
