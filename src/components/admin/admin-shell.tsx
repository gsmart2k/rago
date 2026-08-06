"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Toaster } from "sonner";
import { AdminSidebar } from "./admin-sidebar";
import { AdminTopbar } from "./admin-topbar";
import { AdminBreadcrumbs } from "./breadcrumbs";
import { ADMIN_NAV } from "./nav-config";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  children: React.ReactNode;
  userName: string | null;
  userEmail: string | null;
  isSuperAdmin: boolean;
}

export function AdminShell({ children, userName, userEmail, isSuperAdmin }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const stored = window.localStorage.getItem("rago_admin_sidebar_collapsed");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored === "1") setCollapsed(true);
  }, []);

  useEffect(() => {
    // Close the mobile drawer on navigation — there's no prop to key off of here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      window.localStorage.setItem("rago_admin_sidebar_collapsed", !v ? "1" : "0");
      return !v;
    });
  };

  return (
    <div className="flex h-screen bg-surface text-ink font-sans">
      <Toaster theme="dark" position="top-right" richColors />

      <div className="print:hidden contents">
        <AdminSidebar collapsed={collapsed} onToggle={toggleCollapsed} isSuperAdmin={isSuperAdmin} />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-obsidian-soft border-r border-ink/10 md:hidden flex flex-col"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-ink/10">
                <span className="text-sm text-ink">RAGO Admin</span>
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5 text-gray-soft" />
                </button>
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
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                        active ? "bg-gold/10 text-gold" : "text-gray-soft hover:bg-ink/5 hover:text-ink"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="print:hidden contents">
          <AdminTopbar onMobileMenu={() => setMobileOpen(true)} userName={userName} userEmail={userEmail} />
          <div className="md:hidden border-b border-ink/10 px-4 py-2 bg-surface">
            <AdminBreadcrumbs />
          </div>
        </div>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 print:overflow-visible print:p-0">{children}</main>
      </div>
    </div>
  );
}
