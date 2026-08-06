"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { Modal } from "@/components/admin/ui/modal";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { Field, TextInput, Select, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { updateUserRole, createStaffUser, removeStaffUser } from "@/app/admin/settings/actions";

const ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT"] as const;
type Role = (typeof ROLES)[number];

interface StaffRow {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
}

export function StaffManager({ staff }: { staff: StaffRow[] }) {
  const { data: session } = useSession();
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<StaffRow | null>(null);

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex justify-end">
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gold text-obsidian hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Staff Account
        </button>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        <ul className="divide-y divide-ink/5">
          {staff.map((s) => (
            <li key={s.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm text-ink">{s.name ?? s.email}</p>
                <p className="text-xs text-gray-soft">{s.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Select
                  value={s.role}
                  onChange={async (e) => {
                    try {
                      await updateUserRole(s.id, e.target.value as Role);
                      toast.success("Role updated");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Could not update role.");
                    }
                  }}
                  className="!py-1.5 !text-xs w-40"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.replace("_", " ")}
                    </option>
                  ))}
                </Select>
                <button
                  onClick={() => setRemoving(s)}
                  disabled={s.id === session?.user?.id}
                  className="p-1.5 rounded text-gray-soft hover:text-red-400 hover:bg-red-400/10 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {creating && <CreateStaffModal onClose={() => setCreating(false)} />}

      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name ?? removing.email}?`}
          description="This permanently deletes their admin account."
          confirmLabel="Remove"
          danger
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            try {
              await removeStaffUser(removing.id);
              toast.success("Staff account removed");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Could not remove account.");
            }
            setRemoving(null);
          }}
        />
      )}
    </div>
  );
}

function CreateStaffModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("SUPPORT");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) {
      toast.error("Name, email, and an 8+ character password are required.");
      return;
    }
    setSaving(true);
    try {
      await createStaffUser({ name, email, password, role });
      toast.success("Staff account created");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="New Staff Account" onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" required>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Temporary Password" required hint="At least 8 characters">
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Field label="Role">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.replace("_", " ")}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Creating…" : "Create Account"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
