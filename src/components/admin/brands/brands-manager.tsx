"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Award } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/ui/data-table";
import { Modal } from "@/components/admin/ui/modal";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { ImageUploader } from "@/components/admin/ui/image-uploader";
import { createBrand, updateBrand, deleteBrand, type BrandFormInput } from "@/app/admin/brands/actions";

interface BrandRow {
  id: string;
  name: string;
  tagline: string;
  founded: number;
  heritage: string;
  logoUrl: string | null;
  active: boolean;
  _count: { products: number };
}

const EMPTY: BrandFormInput = { name: "", tagline: "", founded: new Date().getFullYear(), heritage: "", logoUrl: null, active: true };

export function BrandsManager({ brands }: { brands: BrandRow[] }) {
  const [editing, setEditing] = useState<BrandRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<BrandRow | null>(null);

  const columns: DataTableColumn<BrandRow>[] = [
    {
      key: "brand",
      header: "Brand",
      render: (b) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-surface border border-ink/10 shrink-0 relative overflow-hidden">
            {b.logoUrl && <Image src={b.logoUrl} alt={b.name} fill className="object-cover" />}
          </div>
          <div>
            <p className="text-sm text-ink">{b.name}</p>
            <p className="text-xs text-gray-soft">{b.tagline}</p>
          </div>
        </div>
      ),
    },
    { key: "founded", header: "Founded", render: (b) => <span className="text-sm text-gray-soft">{b.founded}</span> },
    { key: "products", header: "Products", render: (b) => <span className="text-sm text-gray-soft">{b._count.products}</span> },
    {
      key: "status",
      header: "Status",
      render: (b) => (
        <span className={b.active ? "text-emerald-400 text-xs" : "text-gray-soft text-xs"}>
          {b.active ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (b) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setEditing(b)} className="p-1.5 rounded text-gray-soft hover:text-ink hover:bg-ink/5">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setDeleting(b)} className="p-1.5 rounded text-gray-soft hover:text-red-400 hover:bg-red-400/10">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-ink">Brands</h1>
          <p className="text-sm text-gray-soft mt-1">{brands.length} total</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gold text-obsidian hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Brand
        </button>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        {brands.length === 0 ? (
          <EmptyState icon={Award} title="No brands yet" />
        ) : (
          <DataTable columns={columns} rows={brands} rowKey={(b) => b.id} />
        )}
      </div>

      {editing && (
        <BrandFormModal
          brand={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          description="This can't be undone. Brands with products attached can't be deleted."
          confirmLabel="Delete"
          danger
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteBrand(deleting.id);
              toast.success("Brand deleted");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Could not delete brand.");
            }
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function BrandFormModal({ brand, onClose }: { brand: BrandRow | null; onClose: () => void }) {
  const [form, setForm] = useState<BrandFormInput>(
    brand
      ? { name: brand.name, tagline: brand.tagline, founded: brand.founded, heritage: brand.heritage, logoUrl: brand.logoUrl, active: brand.active }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.tagline.trim() || !form.heritage.trim()) {
      toast.error("Name, tagline, and heritage are required.");
      return;
    }
    setSaving(true);
    try {
      if (brand) await updateBrand(brand.id, form);
      else await createBrand(form);
      toast.success(brand ? "Brand updated" : "Brand created");
      onClose();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={brand ? "Edit Brand" : "New Brand"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </Field>
        <Field label="Tagline" required>
          <TextInput value={form.tagline} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} />
        </Field>
        <Field label="Founded Year">
          <TextInput
            type="number"
            value={form.founded}
            onChange={(e) => setForm((f) => ({ ...f, founded: Number(e.target.value) }))}
          />
        </Field>
        <Field label="Heritage" required>
          <TextArea rows={3} value={form.heritage} onChange={(e) => setForm((f) => ({ ...f, heritage: e.target.value }))} />
        </Field>
        <Field label="Logo">
          <ImageUploader
            folder="brands"
            images={form.logoUrl ? [{ url: form.logoUrl, alt: form.name }] : []}
            onChange={(imgs) => setForm((f) => ({ ...f, logoUrl: imgs[0]?.url ?? null }))}
          />
        </Field>
        <Toggle checked={form.active} onChange={(v) => setForm((f) => ({ ...f, active: v }))} label="Active" />

        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Brand"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
