"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { History, Plus, Minus } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/ui/data-table";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { Modal } from "@/components/admin/ui/modal";
import { Field, TextInput, PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { adjustStock } from "@/app/admin/inventory/actions";

interface InventoryRow {
  id: string;
  name: string;
  sku: string;
  stockQuantity: number;
  brand: { name: string };
}

interface HistoryEntry {
  id: string;
  delta: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  createdAt: string;
  admin: { name: string | null; email: string } | null;
}

export function InventoryTable({ products }: { products: InventoryRow[] }) {
  const [adjusting, setAdjusting] = useState<InventoryRow | null>(null);
  const [viewingHistory, setViewingHistory] = useState<InventoryRow | null>(null);

  const stockStatus = (qty: number) => (qty === 0 ? "OUT_OF_STOCK" : qty <= 5 ? "LOW_STOCK" : "IN_STOCK");

  const columns: DataTableColumn<InventoryRow>[] = [
    {
      key: "product",
      header: "Product",
      render: (p) => (
        <div>
          <p className="text-sm text-ink">{p.name}</p>
          <p className="text-xs text-gray-soft">{p.brand.name}</p>
        </div>
      ),
    },
    { key: "sku", header: "SKU", render: (p) => <span className="text-sm text-gray-soft">{p.sku}</span> },
    { key: "stock", header: "Stock", render: (p) => <span className="text-sm text-ink">{p.stockQuantity} units</span> },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={stockStatus(p.stockQuantity)} /> },
    {
      key: "actions",
      header: "",
      className: "text-right",
      render: (p) => (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setViewingHistory(p)}
            className="p-1.5 rounded text-gray-soft hover:text-ink hover:bg-ink/5"
            title="History"
          >
            <History className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setAdjusting(p)}
            className="px-3 py-1.5 rounded text-xs border border-ink/15 text-ink hover:bg-ink/5 transition-colors"
          >
            Adjust Stock
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable columns={columns} rows={products} rowKey={(p) => p.id} />

      {adjusting && <AdjustStockModal product={adjusting} onClose={() => setAdjusting(null)} />}
      {viewingHistory && <HistoryModal product={viewingHistory} onClose={() => setViewingHistory(null)} />}
    </>
  );
}

function AdjustStockModal({ product, onClose }: { product: InventoryRow; onClose: () => void }) {
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (delta === 0) {
      toast.error("Enter a non-zero adjustment.");
      return;
    }
    setSaving(true);
    try {
      await adjustStock(product.id, delta, reason);
      toast.success("Stock updated");
      onClose();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Adjust Stock — ${product.name}`} description={`Currently ${product.stockQuantity} units`} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Adjustment" hint="Positive to add stock, negative to remove">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDelta((d) => d - 1)}
              className="p-2 rounded border border-ink/15 text-ink hover:bg-ink/5"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <TextInput
              type="number"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
              className="text-center"
            />
            <button
              type="button"
              onClick={() => setDelta((d) => d + 1)}
              className="p-2 rounded border border-ink/15 text-ink hover:bg-ink/5"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </Field>
        <p className="text-xs text-gray-soft">
          New quantity: <span className="text-ink">{Math.max(0, product.stockQuantity + delta)}</span>
        </p>
        <Field label="Reason" hint="e.g. Restock, damaged, correction">
          <TextInput value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Restock" />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? "Saving…" : "Apply Adjustment"}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}

function HistoryModal({ product, onClose }: { product: InventoryRow; onClose: () => void }) {
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);

  useEffect(() => {
    fetch(`/api/admin/inventory/${product.id}/history`)
      .then((res) => res.json())
      .then((data) => setEntries(data.entries ?? []))
      .catch(() => setEntries([]));
  }, [product.id]);

  return (
    <Modal title={`Inventory History — ${product.name}`} onClose={onClose}>
      {!entries ? (
        <p className="text-sm text-gray-soft">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-gray-soft">No adjustments recorded yet.</p>
      ) : (
        <ul className="divide-y divide-ink/5">
          {entries.map((entry) => (
            <li key={entry.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">
                  {entry.delta >= 0 ? "+" : ""}
                  {entry.delta} ({entry.previousQuantity} → {entry.newQuantity})
                </p>
                <p className="text-xs text-gray-soft">
                  {entry.reason} · {entry.admin?.name ?? entry.admin?.email ?? "System"}
                </p>
              </div>
              <span className="text-xs text-gray-soft">{new Date(entry.createdAt).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
