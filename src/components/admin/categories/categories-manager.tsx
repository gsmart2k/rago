"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/ui/data-table";
import { Modal } from "@/components/admin/ui/modal";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Field, TextInput, TextArea, Select, Toggle, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { createCategory, updateCategory, deleteCategory, type CategoryFormInput } from "@/app/admin/categories/actions";

interface CategoryRow {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  featured: boolean;
  parentId: string | null;
  parent: { name: string } | null;
  _count: { products: number };
}

const EMPTY: CategoryFormInput = { name: "", icon: "", description: "", featured: false, parentId: null };

export function CategoriesManager({ categories }: { categories: CategoryRow[] }) {
  const [editing, setEditing] = useState<CategoryRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<CategoryRow | null>(null);

  const columns: DataTableColumn<CategoryRow>[] = [
    {
      key: "name",
      header: "Category",
      render: (c) => (
        <div className="flex items-center gap-2">
          {c.icon && <span>{c.icon}</span>}
          <span className="text-sm text-ink">{c.name}</span>
        </div>
      ),
    },
    { key: "parent", header: "Parent", render: (c) => <span className="text-sm text-gray-soft">{c.parent?.name ?? "—"}</span> },
    { key: "products", header: "Products", render: (c) => <span className="text-sm text-gray-soft">{c._count.products}</span> },
    {
      key: "featured",
      header: "Featured",
      render: (c) => <span className="text-xs text-gray-soft">{c.featured ? "Yes" : "No"}</span>,
    },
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
          <h1 className="font-serif text-2xl text-ink">Categories</h1>
          <p className="text-sm text-gray-soft mt-1">{categories.length} total</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-gold text-obsidian hover:bg-champagne transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
        {categories.length === 0 ? (
          <EmptyState icon={FolderTree} title="No categories yet" />
        ) : (
          <DataTable columns={columns} rows={categories} rowKey={(c) => c.id} />
        )}
      </div>

      {editing && (
        <CategoryFormModal
          category={editing === "new" ? null : editing}
          allCategories={categories}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          description="Categories with products or subcategories attached can't be deleted."
          confirmLabel="Delete"
          danger
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteCategory(deleting.id);
              toast.success("Category deleted");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Could not delete category.");
            }
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function CategoryFormModal({
  category,
  allCategories,
  onClose,
}: {
  category: CategoryRow | null;
  allCategories: CategoryRow[];
  onClose: () => void;
}) {
  const [form, setForm] = useState<CategoryFormInput>(
    category
      ? {
          name: category.name,
          icon: category.icon ?? "",
          description: category.description ?? "",
          featured: category.featured,
          parentId: category.parentId,
        }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required.");
      return;
    }
    setSaving(true);
    try {
      if (category) await updateCategory(category.id, form);
      else await createCategory(form);
      toast.success(category ? "Category updated" : "Category created");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={category ? "Edit Category" : "New Category"} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Name" required>
          <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </Field>
        <Field label="Icon" hint="An emoji works well, e.g. 💼">
          <TextInput value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} />
        </Field>
        <Field label="Description">
          <TextArea rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </Field>
        <Field label="Parent Category" hint="Optional — leave unset for a top-level category">
          <Select
            value={form.parentId ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value || null }))}
          >
            <option value="">None</option>
            {allCategories
              .filter((c) => c.id !== category?.id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </Select>
        </Field>
        <Toggle checked={form.featured} onChange={(v) => setForm((f) => ({ ...f, featured: v }))} label="Featured" />

        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Category"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
