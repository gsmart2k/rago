"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Field, TextInput, Toggle, PrimaryButton } from "@/components/admin/ui/form-fields";
import { updateStoreSettings, type StoreSettingsInput } from "@/app/admin/settings/actions";

type Section = "store" | "shipping" | "tax" | "email" | "ai";

export function StoreSettingsForm({ initial, section }: { initial: StoreSettingsInput; section: Section }) {
  const [form, setForm] = useState<StoreSettingsInput>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof StoreSettingsInput>(key: K, value: StoreSettingsInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStoreSettings(form);
      toast.success("Settings saved");
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border border-ink/10 rounded-lg bg-obsidian-soft p-5 space-y-4 max-w-lg">
      {section === "store" && (
        <>
          <Field label="Store Name">
            <TextInput value={form.storeName} onChange={(e) => set("storeName", e.target.value)} />
          </Field>
          <Field label="Store Email">
            <TextInput type="email" value={form.storeEmail} onChange={(e) => set("storeEmail", e.target.value)} />
          </Field>
          <Field label="Store Phone">
            <TextInput value={form.storePhone} onChange={(e) => set("storePhone", e.target.value)} />
          </Field>
          <Field label="Store Address">
            <TextInput value={form.storeAddress} onChange={(e) => set("storeAddress", e.target.value)} />
          </Field>
          <Field label="Currency">
            <TextInput value={form.currency} onChange={(e) => set("currency", e.target.value.toUpperCase())} />
          </Field>
        </>
      )}

      {section === "shipping" && (
        <>
          <Field label="Flat Shipping Rate (USD)" hint="0 for free shipping on every order">
            <TextInput type="number" min={0} value={form.flatShippingRate} onChange={(e) => set("flatShippingRate", Number(e.target.value))} />
          </Field>
          <Field label="Free Shipping Over (USD)" hint="Optional order-total threshold">
            <TextInput
              type="number"
              min={0}
              value={form.freeShippingOver ?? ""}
              onChange={(e) => set("freeShippingOver", e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
        </>
      )}

      {section === "tax" && (
        <>
          <p className="text-xs text-gray-soft">
            Placeholder — no live tax provider is connected. This rate is stored only; it isn&rsquo;t applied at checkout yet.
          </p>
          <Field label="Tax Rate (%)">
            <TextInput type="number" min={0} step="0.01" value={form.taxRatePercent} onChange={(e) => set("taxRatePercent", Number(e.target.value))} />
          </Field>
        </>
      )}

      {section === "email" && (
        <>
          <p className="text-xs text-gray-soft">Placeholder — no email provider is connected. This address is stored only.</p>
          <Field label="Support Email">
            <TextInput type="email" value={form.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} />
          </Field>
        </>
      )}

      {section === "ai" && (
        <>
          <p className="text-xs text-gray-soft">
            Controls whether the AI Watch Finder and product AI concierge are offered to customers. The underlying model config lives in
            environment variables (ANTHROPIC_API_KEY).
          </p>
          <Toggle checked={form.aiRecommendations} onChange={(v) => set("aiRecommendations", v)} label="AI Recommendations Enabled" />
        </>
      )}

      <PrimaryButton type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save Changes"}
      </PrimaryButton>
    </form>
  );
}
