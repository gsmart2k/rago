"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Pencil, Copy, Archive, Trash2, Star, TrendingUp, Sparkles } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/ui/data-table";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { priceLabel } from "@/lib/catalog";
import {
  deleteProduct,
  duplicateProduct,
  setProductStatus,
  toggleProductFlag,
  bulkDeleteProducts,
  bulkSetStatus,
} from "@/app/admin/products/actions";
import { cn } from "@/lib/utils";

interface ProductRow {
  id: string;
  name: string;
  sku: string;
  status: string;
  stockQuantity: number;
  priceAmount: number;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  brand: { name: string };
  images: { url: string; alt: string | null }[];
}

export function ProductsTable({ products }: { products: ProductRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const toggleRow = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) => (prev.size === products.length ? new Set() : new Set(products.map((p) => p.id))));
  };

  const runAction = (fn: () => Promise<unknown>, successMsg: string) => {
    startTransition(async () => {
      try {
        await fn();
        toast.success(successMsg);
      } catch {
        toast.error("Something went wrong.");
      }
    });
  };

  const columns: DataTableColumn<ProductRow>[] = [
    {
      key: "product",
      header: "Product",
      render: (p) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded bg-surface border border-ink/10 shrink-0 overflow-hidden relative">
            {p.images[0] && <Image src={p.images[0].url} alt={p.images[0].alt ?? p.name} fill className="object-cover" />}
          </div>
          <div className="min-w-0">
            <Link href={`/admin/products/${p.id}`} className="text-sm text-ink hover:text-gold transition-colors truncate block">
              {p.name}
            </Link>
            <span className="text-xs text-gray-soft">{p.sku}</span>
          </div>
        </div>
      ),
    },
    { key: "brand", header: "Brand", render: (p) => <span className="text-sm text-gray-soft">{p.brand.name}</span> },
    { key: "price", header: "Price", render: (p) => <span className="text-sm text-ink">{priceLabel(p.priceAmount)}</span> },
    {
      key: "stock",
      header: "Stock",
      render: (p) => (
        <span className={cn("text-sm", p.stockQuantity === 0 ? "text-red-400" : p.stockQuantity <= 5 ? "text-amber-400" : "text-gray-soft")}>
          {p.stockQuantity}
        </span>
      ),
    },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
    {
      key: "flags",
      header: "Flags",
      render: (p) => (
        <div className="flex items-center gap-1.5">
          <FlagToggle
            active={p.featured}
            icon={Star}
            label="Featured"
            onClick={() => runAction(() => toggleProductFlag(p.id, "featured", !p.featured), "Updated")}
          />
          <FlagToggle
            active={p.bestSeller}
            icon={TrendingUp}
            label="Best Seller"
            onClick={() => runAction(() => toggleProductFlag(p.id, "bestSeller", !p.bestSeller), "Updated")}
          />
          <FlagToggle
            active={p.newArrival}
            icon={Sparkles}
            label="New Arrival"
            onClick={() => runAction(() => toggleProductFlag(p.id, "newArrival", !p.newArrival), "Updated")}
          />
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/products/${p.id}`}
            title="Edit"
            className="p-1.5 rounded text-gray-soft hover:text-ink hover:bg-ink/5 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <IconButton title="Duplicate" onClick={() => runAction(() => duplicateProduct(p.id), "Product duplicated")}>
            <Copy className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            title={p.status === "ARCHIVED" ? "Publish" : "Archive"}
            onClick={() =>
              runAction(
                () => setProductStatus(p.id, p.status === "ARCHIVED" ? "PUBLISHED" : "ARCHIVED"),
                p.status === "ARCHIVED" ? "Product published" : "Product archived"
              )
            }
          >
            <Archive className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton title="Delete" danger onClick={() => setConfirmDeleteId(p.id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <div className={pending ? "opacity-60 pointer-events-none transition-opacity" : "transition-opacity"}>
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-gold/5 border-b border-ink/10">
          <span className="text-xs text-gray-soft">{selected.size} selected</span>
          <button
            type="button"
            onClick={() => runAction(() => bulkSetStatus([...selected], "PUBLISHED"), "Products published")}
            className="text-xs text-gray-soft hover:text-ink transition-colors"
          >
            Publish
          </button>
          <button
            type="button"
            onClick={() => runAction(() => bulkSetStatus([...selected], "ARCHIVED"), "Products archived")}
            className="text-xs text-gray-soft hover:text-ink transition-colors"
          >
            Archive
          </button>
          <button
            type="button"
            onClick={() => setConfirmBulkDelete(true)}
            className="text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            Delete
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={products}
        rowKey={(p) => p.id}
        selectable
        selected={selected}
        onToggleRow={toggleRow}
        onToggleAll={toggleAll}
      />

      {confirmDeleteId && (
        <ConfirmDialog
          title="Delete product?"
          description="This permanently deletes the product and its images. This can't be undone."
          confirmLabel="Delete"
          danger
          onClose={() => setConfirmDeleteId(null)}
          onConfirm={async () => {
            await deleteProduct(confirmDeleteId);
            toast.success("Product deleted");
            setConfirmDeleteId(null);
          }}
        />
      )}

      {confirmBulkDelete && (
        <ConfirmDialog
          title={`Delete ${selected.size} products?`}
          description="This permanently deletes the selected products and their images. This can't be undone."
          confirmLabel="Delete All"
          danger
          onClose={() => setConfirmBulkDelete(false)}
          onConfirm={async () => {
            await bulkDeleteProducts([...selected]);
            toast.success("Products deleted");
            setSelected(new Set());
            setConfirmBulkDelete(false);
          }}
        />
      )}
    </div>
  );
}

function IconButton({
  children,
  title,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "p-1.5 rounded transition-colors",
        danger ? "text-gray-soft hover:text-red-400 hover:bg-red-400/10" : "text-gray-soft hover:text-ink hover:bg-ink/5"
      )}
    >
      {children}
    </button>
  );
}

function FlagToggle({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: typeof Star;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={cn(
        "h-6 w-6 rounded flex items-center justify-center transition-colors",
        active ? "bg-gold/15 text-gold" : "text-gray-soft/40 hover:text-gray-soft hover:bg-ink/5"
      )}
    >
      <Icon className="h-3 w-3" />
    </button>
  );
}
