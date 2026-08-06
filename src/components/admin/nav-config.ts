import {
  LayoutDashboard,
  Package,
  Award,
  FolderTree,
  LayoutGrid,
  ShoppingCart,
  Users,
  Star,
  Sparkles,
  Boxes,
  BarChart3,
  Settings,
  Upload,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Import", href: "/admin/import", icon: Upload },
  { label: "Brands", href: "/admin/brands", icon: Award },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Collections", href: "/admin/collections", icon: LayoutGrid },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "AI Recommendations", href: "/admin/ai-recommendations", icon: Sparkles },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings, superAdminOnly: true },
];

export function labelForSegment(segment: string): string {
  const match = ADMIN_NAV.find((item) => item.href === `/admin/${segment}`);
  if (match) return match.label;
  // Fallback for detail routes like /admin/products/[id]
  return segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
