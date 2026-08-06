import type { Metadata } from "next";
import { requireAdmin, isSuperAdmin } from "@/lib/admin/guard";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "RAGO Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <AdminShell
      userName={session.user.name ?? null}
      userEmail={session.user.email ?? null}
      isSuperAdmin={isSuperAdmin(session.user.role)}
    >
      {children}
    </AdminShell>
  );
}
