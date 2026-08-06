import Link from "next/link";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { priceLabel } from "@/lib/catalog";
import { globalSearch } from "@/lib/admin/search";

export const metadata = { title: "Search — RAGO Admin" };

export default async function AdminSearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await globalSearch(q);
  const totalResults =
    results.products.length + results.orders.length + results.customers.length + results.brands.length + results.collections.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">Search Results</h1>
        <p className="text-sm text-gray-soft mt-1">
          {totalResults} results for &ldquo;{q}&rdquo;
        </p>
      </div>

      {totalResults === 0 ? (
        <EmptyState icon={Search} title="No results found" description="Try a different search term." />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <ResultPanel title="Products">
            {results.products.map((p) => (
              <ResultRow key={p.id} href={`/admin/products/${p.id}`} title={p.name} subtitle={p.sku} trailing={priceLabel(p.priceAmount)} />
            ))}
          </ResultPanel>
          <ResultPanel title="Orders">
            {results.orders.map((o) => (
              <ResultRow key={o.id} href={`/admin/orders/${o.id}`} title={o.orderNumber} subtitle={o.shippingName} trailing={o.status} />
            ))}
          </ResultPanel>
          <ResultPanel title="Customers">
            {results.customers.map((c) => (
              <ResultRow key={c.id} href={`/admin/customers/${c.id}`} title={c.name ?? c.email} subtitle={c.email} />
            ))}
          </ResultPanel>
          <ResultPanel title="Brands">
            {results.brands.map((b) => (
              <ResultRow key={b.id} href="/admin/brands" title={b.name} subtitle={b.tagline} />
            ))}
          </ResultPanel>
          <ResultPanel title="Collections">
            {results.collections.map((c) => (
              <ResultRow key={c.id} href="/admin/collections" title={c.name} subtitle={c.description} />
            ))}
          </ResultPanel>
        </div>
      )}
    </div>
  );
}

function ResultPanel({ title, children }: { title: string; children: React.ReactNode }) {
  const items = Array.isArray(children) ? children.filter(Boolean) : children ? [children] : [];
  if (items.length === 0) return null;
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
      <div className="px-4 py-3 border-b border-ink/10">
        <h2 className="text-sm text-ink">{title}</h2>
      </div>
      <ul className="divide-y divide-ink/5">{children}</ul>
    </div>
  );
}

function ResultRow({ href, title, subtitle, trailing }: { href: string; title: string; subtitle?: string | null; trailing?: string }) {
  return (
    <li className="px-4 py-3 flex items-center justify-between">
      <Link href={href} className="min-w-0">
        <p className="text-sm text-ink hover:text-gold transition-colors truncate">{title}</p>
        {subtitle && <p className="text-xs text-gray-soft truncate">{subtitle}</p>}
      </Link>
      {trailing && <span className="text-xs text-gray-soft shrink-0 ml-3">{trailing}</span>}
    </li>
  );
}
