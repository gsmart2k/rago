"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { labelForSegment } from "./nav-config";

export function AdminBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);

  const crumbs = [
    { label: "Admin", href: "/admin" },
    ...segments.map((segment, i) => ({
      label: labelForSegment(segment),
      href: `/admin/${segments.slice(0, i + 1).join("/")}`,
    })),
  ];

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-soft min-w-0">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1;
        return (
          <span key={crumb.href} className="flex items-center gap-1.5 min-w-0">
            {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />}
            {isLast ? (
              <span className="text-ink truncate">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="hover:text-ink transition-colors truncate">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
