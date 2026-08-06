import { requireSuperAdmin } from "@/lib/admin/guard";
import { SettingsTabs } from "@/components/admin/settings/settings-tabs";

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Settings</h1>
        <p className="text-sm text-gray-soft mt-1">Super Admin only.</p>
      </div>
      <SettingsTabs />
      {children}
    </div>
  );
}
