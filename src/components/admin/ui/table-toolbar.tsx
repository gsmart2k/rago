"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

/** Updates one query param on the current admin list route, resetting pagination. */
export function useTableFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (key: string, value: string | undefined) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };
}

interface TableToolbarProps {
  searchPlaceholder?: string;
  defaultQuery?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  bulkBar?: React.ReactNode;
}

export function TableToolbar({
  searchPlaceholder = "Search…",
  defaultQuery = "",
  filters,
  actions,
  bulkBar,
}: TableToolbarProps) {
  const setFilter = useTableFilter();
  const [query, setQuery] = useState(defaultQuery);

  return (
    <div className="border-b border-ink/10 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter("q", query || undefined);
          }}
          className="relative flex-1 sm:max-w-xs"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-surface border border-ink/10 rounded-md pl-9 pr-3 py-2 text-sm text-ink placeholder:text-gray-soft focus:outline-none focus:border-gold/50"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">{filters}</div>

        <div className="sm:ml-auto flex items-center gap-2">{actions}</div>
      </div>

      {bulkBar}
    </div>
  );
}

export function FilterSelect({
  paramKey,
  label,
  options,
  value,
}: {
  paramKey: string;
  label: string;
  options: { label: string; value: string }[];
  value?: string;
}) {
  const setFilter = useTableFilter();
  return (
    <select
      value={value ?? ""}
      onChange={(e) => setFilter(paramKey, e.target.value || undefined)}
      className="bg-surface border border-ink/10 rounded-md px-3 py-2 text-xs text-ink focus:outline-none focus:border-gold/50"
    >
      <option value="">{label}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
