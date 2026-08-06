"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, LayoutGrid } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/ui/data-table";
import { Modal } from "@/components/admin/ui/modal";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { createCollection, updateCollection, deleteCollection, type CollectionFormInput } from "@/app/admin/collections/actions";

interface CollectionRow {
  id: string;
  name: string;
  description: string;
  accent: string;
  featured: boolean;
  _count: { products: number };
}

const EMPTY: CollectionFormInput = { name: "", description: "", accent: "#C6A15B", featured: false };

export function CollectionsManager({ collections }: { collections: CollectionRow[] }) {
  const [editing, setEditing] = useState<CollectionRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<CollectionRow | null>(null);

  const columns: DataTableColumn<CollectionRow>[] = [
    {
      key: "name",
      header: "Collection",
      render: (c) => (
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: c.accent }} />
          <div>
            <p className="text-sm text-ink">{c.name}</p>
            <p className="text-xs text-gray-soft truncate max-w-xs">{c.description}</p>
          </div>
        </div>
      ),
    },
    { key: "products", header: "Products", render: (c) => <span className="text-sm text-gray-soft">{c._count.products}</span> },
    { key: "featured", header: "Featured", render: (c) => <span className="text-xs text-gray-soft">{c.featured ? "Yes" : "No"}</span> },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (c) => (
        <div className="flex justify-end gap-1">
          <button onClick={() => setEditing(c)} className="p-1.5 rounded text-gray-soft hover:text-ink hover:bg-ink/5">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setDeleting(c)} className="p-1.5 rounded text-gray-soft hover:text-red-400 hover:bg-red-400/10">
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
          <h1 className="font-serif text-2xl text-ink">Collections</h1>
          <p className="text-sm text-gray-soft mt-1">{collections.length} total</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gold text-obsidian hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Collection
        </button>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        {collections.length === 0 ? (
          <EmptyState icon={LayoutGrid} title="No collections yet" />
        ) : (
          <DataTable columns={columns} rows={collections} rowKey={(c) => c.id} />
        )}
      </div>

      {editing && <CollectionFormModal collection={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          description="Collections with products attached can't be deleted."
          confirmLabel="Delete"
          danger
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteCollection(deleting.id);
              toast.success("Collection deleted");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Could not delete collection.");
            }
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function CollectionFormModal({ collection, onClose }: { collection: CollectionRow | null; onClose: () => void }) {
  const [form, setForm] = useState<CollectionFormInput>(
    collection
      ? { name: collection.name, description: collection.description, accent: collection.accent, featured: collection.featured }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) {
      toast.error("Name and description are required.");
      return;
    }
    setSaving(true);
    try {
      if (collection) await updateCollection(collection.id, form);
      else await createCollection(form);
      toast.success(collection ? "Collection updated" : "Collection created");
      onClose();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={collection ? "Edit Collection" : "New Collection"} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </Field>
        <Field label="Description" required>
          <TextArea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </Field>
        <Field label="Accent Color">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={form.accent}
              onChange={(e) => setForm((f) => ({ ...f, accent: e.target.value }))}
              className="h-9 w-9 rounded border border-ink/10 bg-transparent"
            />
            <TextInput value={form.accent} onChange={(e) => setForm((f) => ({ ...f, accent: e.target.value }))} />
          </div>
        </Field>
        <Toggle checked={form.featured} onChange={(v) => setForm((f) => ({ ...f, featured: v }))} label="Featured" />

        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Collection"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
