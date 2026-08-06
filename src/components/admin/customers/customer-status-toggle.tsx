"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SecondaryButton, DangerButton } from "@/components/admin/ui/form-fields";
import { setCustomerDisabled } from "@/app/admin/customers/actions";

export function CustomerStatusToggle({ id, disabled }: { id: string; disabled: boolean }) {
  const [current, setCurrent] = useState(disabled);
  const [saving, setSaving] = useState(false);

  const toggle = async () => {
    setSaving(true);
    try {
      await setCustomerDisabled(id, !current);
      setCurrent(!current);
      toast.success(!current ? "Customer disabled" : "Customer re-enabled");
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return current ? (
    <SecondaryButton type="button" onClick={toggle} disabled={saving}>
      Re-enable Account
    </SecondaryButton>
  ) : (
    <DangerButton type="button" onClick={toggle} disabled={saving}>
      Disable Account
    </DangerButton>
  );
}
