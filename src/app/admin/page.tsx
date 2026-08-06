import Link from "next/link";
import {
  Package,
  ShoppingCart,
  DollarSign,
  Users,
  AlertTriangle,
  XCircle,
  Plus,
  Upload,
  Tag,
  Sparkles,
} from "lucide-react";
import { StatsCard } from "@/components/admin/ui/stats-card";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { priceLabel } from "@/lib/catalog";
import {
  getDashboardStats,
  getRecentOrders,
  getRecentCustomers,
  getTopSellingProducts,
  getRecentReviews,
  getInventoryAlerts,
} from "@/lib/admin/dashboard";

export const metadata = { title: "Dashboard — RAGO Admin" };

export default async function AdminDashboardPage() {
  const [stats, recentOrders, recentCustomers, topProducts, recentReviews, inventoryAlerts] = await Promise.all([
    getDashboardStats(),
    getRecentOrders(5),
    getRecentCustomers(5),
    getTopSellingProducts(5),
    getRecentReviews(5),
    getInventoryAlerts(6),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">Dashboard</h1>
        <p className="text-sm text-gray-soft mt-1">An overview of the RAGO store.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard label="Total Products" value={String(stats.totalProducts)} icon={Package} href="/admin/products" />
        <StatsCard label="Active Orders" value={String(stats.activeOrders)} icon={ShoppingCart} href="/admin/orders" />
        <StatsCard label="Revenue" value={priceLabel(stats.revenue)} icon={DollarSign} href="/admin/analytics" />
        <StatsCard label="Customers" value={String(stats.totalCustomers)} icon={Users} href="/admin/customers" />
        <StatsCard
          label="Low Stock"
          value={String(stats.lowStock)}
          icon={AlertTriangle}
          href="/admin/inventory"
          tone="warning"
        />
        <StatsCard
          label="Out of Stock"
          value={String(stats.outOfStock)}
          icon={XCircle}
          href="/admin/inventory"
          tone="danger"
        />
      </div>

      <div>
        <h2 className="text-xs uppercase tracking-wide text-gray-soft mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <QuickAction href="/admin/products/new" icon={Plus} label="New Product" />
          <QuickAction href="/admin/import" icon={Upload} label="Import Products" />
          <QuickAction href="/admin/collections" icon={Tag} label="Manage Collections" />
          <QuickAction href="/admin/ai-recommendations" icon={Sparkles} label="AI Analytics" />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Recent Orders" href="/admin/orders">
          {recentOrders.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="No orders yet" />
          ) : (
            <ul className="divide-y divide-ink/5">
              {recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between px-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/orders/${order.id}`} className="text-sm text-ink hover:text-gold transition-colors">
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-gray-soft truncate">{order.shippingName}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm text-gray-soft">{priceLabel(order.subtotalAmount)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent Customers" href="/admin/customers">
          {recentCustomers.length === 0 ? (
            <EmptyState icon={Users} title="No customers yet" />
          ) : (
            <ul className="divide-y divide-ink/5">
              {recentCustomers.map((customer) => (
                <li key={customer.id} className="flex items-center justify-between px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/customers/${customer.id}`}
                      className="text-sm text-ink hover:text-gold transition-colors truncate block"
                    >
                      {customer.name ?? customer.email}
                    </Link>
                    <p className="text-xs text-gray-soft truncate">{customer.email}</p>
                  </div>
                  <span className="text-xs text-gray-soft shrink-0">{customer._count.orders} orders</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Top Selling Products" href="/admin/products">
          {topProducts.length === 0 ? (
            <EmptyState icon={Package} title="No sales yet" />
          ) : (
            <ul className="divide-y divide-ink/5">
              {topProducts.map(({ product, sold }) => (
                <li key={product.id} className="flex items-center justify-between px-4 py-3">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-sm text-ink hover:text-gold transition-colors truncate"
                  >
                    {product.name}
                  </Link>
                  <span className="text-xs text-gray-soft shrink-0">{sold} sold</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent Reviews" href="/admin/reviews">
          {recentReviews.length === 0 ? (
            <EmptyState icon={Sparkles} title="No reviews yet" />
          ) : (
            <ul className="divide-y divide-ink/5">
              {recentReviews.map((review) => (
                <li key={review.id} className="px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-ink truncate">{review.product.name}</span>
                    <StatusBadge status={review.status} />
                  </div>
                  <p className="text-xs text-gray-soft mt-1 truncate">
                    {review.author} — {"★".repeat(review.rating)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Inventory Alerts" href="/admin/inventory">
        {inventoryAlerts.length === 0 ? (
          <EmptyState icon={AlertTriangle} title="Stock levels look healthy" />
        ) : (
          <ul className="divide-y divide-ink/5">
            {inventoryAlerts.map((product) => (
              <li key={product.id} className="flex items-center justify-between px-4 py-3">
                <Link
                  href={`/admin/products/${product.id}`}
                  className="text-sm text-ink hover:text-gold transition-colors truncate"
                >
                  {product.name}
                </Link>
                <span className="text-xs shrink-0">
                  <StatusBadge status={product.stockQuantity === 0 ? "OUT_OF_STOCK" : "LOW_STOCK"} />
                  <span className="text-gray-soft ml-2">{product.stockQuantity} units</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink/10">
        <h2 className="text-sm text-ink">{title}</h2>
        <Link href={href} className="text-xs text-gray-soft hover:text-ink transition-colors">
          View all
        </Link>
      </div>
      {children}
    </div>
  );
}

function QuickAction({ href, icon: Icon, label }: { href: string; icon: typeof Plus; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-md border border-ink/10 bg-obsidian-soft px-4 py-2.5 text-sm text-ink hover:border-gold/40 hover:text-gold transition-colors"
    >
      <Icon className="h-4 w-4" strokeWidth={1.75} />
      {label}
    </Link>
  );
}
