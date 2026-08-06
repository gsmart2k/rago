"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { ADMIN_NAV } from "./nav-config";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  isSuperAdmin: boolean;
}

export function AdminSidebar({ collapsed, onToggle, isSuperAdmin }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col shrink-0 border-r border-ink/10 bg-obsidian-soft transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-[240px]"
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-ink/10">
        <Link href="/admin" className="flex items-center gap-2 overflow-hidden">
          <span className="font-serif text-lg text-ink shrink-0">R</span>
          {!collapsed && (
            <span className="text-sm tracking-wide text-ink whitespace-nowrap">
              RAGO Admin
            </span>
          )}
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {ADMIN_NAV.filter((item) => !item.superAdminOnly || isSuperAdmin).map((item) => {
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-gold/10 text-gold"
                  : "text-gray-soft hover:bg-ink/5 hover:text-ink"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-2 border-t border-ink/10 px-4 py-3 text-xs text-gray-soft hover:text-ink transition-colors"
      >
        {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
}
