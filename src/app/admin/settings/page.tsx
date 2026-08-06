import { StoreSettingsForm } from "@/components/admin/settings/store-settings-form";
import { getStoreSettings } from "@/lib/admin/settings";

export const metadata = { title: "Store Settings — RAGO Admin" };

export default async function StoreSettingsPage() {
  const settings = await getStoreSettings();
  return <StoreSettingsForm initial={settings} section="store" />;
}
