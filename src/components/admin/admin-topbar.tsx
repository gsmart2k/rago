"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Menu, Search, LogOut, ExternalLink } from "lucide-react";
import { AdminBreadcrumbs } from "./breadcrumbs";
import { ThemeToggle } from "@/components/theme-toggle";

interface AdminTopbarProps {
  onMobileMenu: () => void;
  userName: string | null;
  userEmail: string | null;
}

export function AdminTopbar({ onMobileMenu, userName, userEmail }: AdminTopbarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = (userName ?? userEmail ?? "A")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/admin/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="h-16 shrink-0 border-b border-ink/10 bg-surface flex items-center gap-4 px-4 sm:px-6">
      <button
        type="button"
        onClick={onMobileMenu}
        className="md:hidden text-gray-soft hover:text-ink transition-colors"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden md:block min-w-0 flex-1">
        <AdminBreadcrumbs />
      </div>

      <form onSubmit={handleSearch} className="flex-1 md:flex-none md:w-72">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, orders, customers…"
            className="w-full bg-obsidian-soft border border-ink/10 rounded-md pl-9 pr-3 py-2 text-sm text-ink placeholder:text-gray-soft focus:outline-none focus:border-gold/50"
          />
        </div>
      </form>

      <ThemeToggle className="shrink-0 text-gray-soft hover:text-ink transition-colors p-1.5 rounded-md hover:bg-ink/5" />

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="h-8 w-8 rounded-full bg-gold/15 text-gold text-xs font-medium flex items-center justify-center hover:bg-gold/25 transition-colors"
        >
          {initials}
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-10 z-20 w-56 rounded-md border border-ink/10 bg-obsidian-soft py-1 shadow-xl">
              <div className="px-3 py-2 border-b border-ink/10">
                <p className="text-sm text-ink truncate">{userName ?? "Admin"}</p>
                <p className="text-xs text-gray-soft truncate">{userEmail}</p>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-soft hover:bg-ink/5 hover:text-ink transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Store
              </a>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-soft hover:bg-ink/5 hover:text-ink transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
