import { StaffManager } from "@/components/admin/settings/staff-manager";
import { listStaffUsers } from "@/lib/admin/settings";

export const metadata = { title: "User Roles — RAGO Admin" };

export default async function UserRolesSettingsPage() {
  const staff = await listStaffUsers();
  return <StaffManager staff={staff.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() }))} />;
}
