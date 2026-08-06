import { StoreSettingsForm } from "@/components/admin/settings/store-settings-form";
import { getStoreSettings } from "@/lib/admin/settings";

export const metadata = { title: "AI Configuration — RAGO Admin" };

export default async function AiSettingsPage() {
  const settings = await getStoreSettings();
  return <StoreSettingsForm initial={settings} section="ai" />;
}
