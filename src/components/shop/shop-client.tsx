"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ui/product-card";
import { cn } from "@/lib/utils";
import type { Brand, Category, Product } from "@/lib/catalog/types";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

interface Filters {
  brandIds: Set<string>;
  occasions: Set<string>;
  strapTypes: Set<string>;
  caseSizes: Set<string>;
  movements: Set<string>;
  colors: Set<string>;
  maxPrice: number;
}

function toggle(set: Set<string>, value: string): Set<string> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

interface ShopClientProps {
  products: Product[];
  brands: Brand[];
  categories: Category[];
}

export function ShopClient({ products, brands, categories }: ShopClientProps) {
  const strapTypes = useMemo(() => Array.from(new Set(products.map((p) => p.strapType))).sort(), [products]);
  const caseSizes = useMemo(() => Array.from(new Set(products.map((p) => p.caseSize))).sort(), [products]);
  const movements = useMemo(() => Array.from(new Set(products.map((p) => p.movement))).sort(), [products]);
  const caseColors = useMemo(() => Array.from(new Set(products.map((p) => p.metal))).sort(), [products]);
  const maxPrice = useMemo(
    () => (products.length ? Math.max(...products.map((p) => p.pricing.amount)) : 0),
    [products]
  );

  const emptyFilters: Filters = {
    brandIds: new Set(),
    occasions: new Set(),
    strapTypes: new Set(),
    caseSizes: new Set(),
    movements: new Set(),
    colors: new Set(),
    maxPrice,
  };

  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>("featured");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((product) => {
      if (q) {
        const brandName = brands.find((b) => b.id === product.brandId)?.name ?? "";
        const haystack = `${product.name} ${brandName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.brandIds.size && !filters.brandIds.has(product.brandId)) return false;
      if (filters.occasions.size && !product.occasionTags.some((o) => filters.occasions.has(o)))
        return false;
      if (filters.strapTypes.size && !filters.strapTypes.has(product.strapType)) return false;
      if (filters.caseSizes.size && !filters.caseSizes.has(product.caseSize)) return false;
      if (filters.movements.size && !filters.movements.has(product.movement)) return false;
      if (filters.colors.size && !filters.colors.has(product.metal)) return false;
      if (product.pricing.amount > filters.maxPrice) return false;
      return true;
    });

    list = [...list];
    if (sort === "price-asc") list.sort((a, b) => a.pricing.amount - b.pricing.amount);
    if (sort === "price-desc") list.sort((a, b) => b.pricing.amount - a.pricing.amount);
    if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [filters, sort, search, products, brands]);

  const activeCount =
    filters.brandIds.size +
    filters.occasions.size +
    filters.strapTypes.size +
    filters.caseSizes.size +
    filters.movements.size +
    filters.colors.size +
    (filters.maxPrice < maxPrice ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
        <div>
          <span className="text-[11px] uppercase tracking-luxury text-gold">Shop</span>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">The Full Collection</h1>
          <p className="mt-3 text-sm text-gray-soft">
            {filtered.length} {filtered.length === 1 ? "watch" : "watches"}
            {activeCount > 0 ? ` · ${activeCount} filter${activeCount === 1 ? "" : "s"} applied` : ""}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watches..."
            className="bg-obsidian-soft border border-ink/15 text-sm text-ink placeholder:text-gray-soft px-4 py-3 focus:outline-none focus:border-gold/60 sm:w-56"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="bg-obsidian-soft border border-ink/15 text-xs uppercase tracking-luxury text-ink px-4 py-3 focus:outline-none focus:border-gold/60"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[240px_1fr] gap-12">
        <aside className="space-y-10">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => setFilters(emptyFilters)}
              className="text-[11px] uppercase tracking-luxury text-gold hover:text-champagne transition-colors"
            >
              Clear All Filters
            </button>
          )}

          <FilterGroup title="Brand">
            {brands.map((brand) => (
              <FilterCheckbox
                key={brand.id}
                label={brand.name}
                checked={filters.brandIds.has(brand.id)}
                onChange={() => setFilters((f) => ({ ...f, brandIds: toggle(f.brandIds, brand.id) }))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Price">
            <input
              type="range"
              min={0}
              max={maxPrice}
              step={50}
              value={filters.maxPrice}
              onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
              className="w-full accent-gold"
            />
            <span className="text-xs text-gray-soft">Up to ${filters.maxPrice.toLocaleString()}</span>
          </FilterGroup>

          <FilterGroup title="Occasion">
            {categories.map((cat) => (
              <FilterCheckbox
                key={cat.id}
                label={cat.name}
                checked={filters.occasions.has(cat.name)}
                onChange={() => setFilters((f) => ({ ...f, occasions: toggle(f.occasions, cat.name) }))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Strap">
            {strapTypes.map((strap) => (
              <FilterCheckbox
                key={strap}
                label={strap}
                checked={filters.strapTypes.has(strap)}
                onChange={() => setFilters((f) => ({ ...f, strapTypes: toggle(f.strapTypes, strap) }))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Case Color">
            {caseColors.map((color) => (
              <FilterCheckbox
                key={color}
                label={color}
                checked={filters.colors.has(color)}
                onChange={() => setFilters((f) => ({ ...f, colors: toggle(f.colors, color) }))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Case Size">
            {caseSizes.map((size) => (
              <FilterCheckbox
                key={size}
                label={size}
                checked={filters.caseSizes.has(size)}
                onChange={() => setFilters((f) => ({ ...f, caseSizes: toggle(f.caseSizes, size) }))}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Movement">
            {movements.map((movement) => (
              <FilterCheckbox
                key={movement}
                label={movement}
                checked={filters.movements.has(movement)}
                onChange={() => setFilters((f) => ({ ...f, movements: toggle(f.movements, movement) }))}
              />
            ))}
          </FilterGroup>
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="border border-ink/10 py-24 text-center">
              <p className="text-gray-soft">No watches match those filters.</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(emptyFilters);
                  setSearch("");
                }}
                className="mt-4 text-[11px] uppercase tracking-luxury text-gold hover:text-champagne transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-[11px] uppercase tracking-luxury text-gray-soft block mb-4">{title}</span>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center border transition-colors",
          checked ? "border-gold bg-gold" : "border-ink/25 group-hover:border-ink/50"
        )}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
            <path d="M2 6l3 3 5-6" stroke="#050505" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span className="text-sm text-gray-soft group-hover:text-ink transition-colors">{label}</span>
    </label>
  );
}
