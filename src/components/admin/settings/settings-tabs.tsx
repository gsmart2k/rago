"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Store", href: "/admin/settings" },
  { label: "Shipping", href: "/admin/settings/shipping" },
  { label: "Tax", href: "/admin/settings/tax" },
  { label: "Email", href: "/admin/settings/email" },
  { label: "AI Configuration", href: "/admin/settings/ai" },
  { label: "User Roles", href: "/admin/settings/users" },
  { label: "Security", href: "/admin/settings/security" },
];

export function SettingsTabs() {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap gap-1 border-b border-ink/10">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "px-3 py-2 text-xs uppercase tracking-wide border-b-2 -mb-px transition-colors",
              active ? "border-gold text-gold" : "border-transparent text-gray-soft hover:text-ink"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
