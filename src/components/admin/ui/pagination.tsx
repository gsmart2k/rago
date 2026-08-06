import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

function hrefFor(basePath: string, params: Record<string, string | undefined>, page: number) {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") usp.set(key, value);
  }
  usp.set("page", String(page));
  return `${basePath}?${usp.toString()}`;
}

export function Pagination({ page, totalPages, basePath, searchParams = {} }: PaginationProps) {
  if (totalPages <= 1) return null;

  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="flex items-center justify-between border-t border-ink/10 px-4 py-3">
      <span className="text-xs text-gray-soft">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        {prevDisabled ? (
          <span className="p-2 text-gray-soft/30">
            <ChevronLeft className="h-4 w-4" />
          </span>
        ) : (
          <Link
            href={hrefFor(basePath, searchParams, page - 1)}
            className="p-2 text-gray-soft hover:text-ink hover:bg-ink/5 rounded-md transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        )}
        {nextDisabled ? (
          <span className="p-2 text-gray-soft/30">
            <ChevronRight className="h-4 w-4" />
          </span>
        ) : (
          <Link
            href={hrefFor(basePath, searchParams, page + 1)}
            className="p-2 text-gray-soft hover:text-ink hover:bg-ink/5 rounded-md transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
