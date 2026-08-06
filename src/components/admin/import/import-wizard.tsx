"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/admin/ui/form-fields";
import { previewImport, confirmImport, type PreviewResult, type PreviewRow } from "@/app/admin/import/actions";

export function ImportWizard() {
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ created: number; skipped: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setParsing(true);
    setResult(null);
    const formData = new FormData();
    formData.append("file", file);
    const res = await previewImport(formData);
    setParsing(false);
    if ("error" in res) {
      toast.error(res.error);
      return;
    }
    setPreview(res);
  };

  const handleConfirm = async () => {
    if (!preview) return;
    setImporting(true);
    try {
      const validRows: PreviewRow[] = preview.rows.filter((r) => r.errors.length === 0 && !r.isDuplicate);
      const summary = await confirmImport(preview.fileName, preview.format, validRows);
      setResult({ created: summary.created, skipped: preview.rows.length - summary.created });
      toast.success(`Imported ${summary.created} products`);
      setPreview(null);
    } catch {
      toast.error("Import failed.");
    } finally {
      setImporting(false);
    }
  };

  if (result) {
    return (
      <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-8 text-center">
        <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
        <p className="mt-3 text-ink">
          Imported {result.created} product{result.created === 1 ? "" : "s"}
          {result.skipped > 0 ? `, skipped ${result.skipped}` : ""}.
        </p>
        <SecondaryButton className="mt-4" onClick={() => setResult(null)}>
          Import Another File
        </SecondaryButton>
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="space-y-4">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-ink/15 rounded-lg p-12 text-center cursor-pointer hover:border-gold/40 transition-colors"
        >
          <Upload className="h-6 w-6 mx-auto text-gray-soft" />
          <p className="mt-3 text-sm text-ink">{parsing ? "Parsing…" : "Drag a CSV, XLSX, or JSON file here, or click to browse"}</p>
          <p className="text-xs text-gray-soft/70 mt-1">Up to 500 rows per import</p>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls,.json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </div>

        <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5">
          <h3 className="text-sm text-ink mb-2">Expected Columns</h3>
          <p className="text-xs text-gray-soft mb-3">
            Required: name, sku, priceAmount, brand, categories, metal, caseMaterial, caseSize, dialColor, strapColor,
            waterResistance, description, craftsmanship, materials.
          </p>
          <p className="text-xs text-gray-soft">
            Optional: slug (auto-generated if blank), collections, stockQuantity, strapType, movement, status,
            compareAtAmount, imageUrl (fetched, resized, and optimized automatically). Use comma-separated names for
            categories/collections, matching existing Category/Collection names exactly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-ink/10 rounded-lg bg-obsidian-soft p-4">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-ink">{preview.fileName}</span>
          <span className="flex items-center gap-1 text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> {preview.validCount} valid
          </span>
          {preview.errorCount > 0 && (
            <span className="flex items-center gap-1 text-red-400">
              <XCircle className="h-3.5 w-3.5" /> {preview.errorCount} errors
            </span>
          )}
          {preview.duplicateCount > 0 && (
            <span className="flex items-center gap-1 text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" /> {preview.duplicateCount} duplicates
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <SecondaryButton onClick={() => setPreview(null)}>Cancel</SecondaryButton>
          <PrimaryButton onClick={handleConfirm} disabled={importing || preview.validCount === 0}>
            {importing ? "Importing…" : `Import ${preview.validCount} Products`}
          </PrimaryButton>
        </div>
      </div>

      <div className="border border-ink/10 rounded-lg bg-obsidian-soft overflow-hidden">
        <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-obsidian-soft">
              <tr className="border-b border-ink/10 text-left">
                <th className="px-3 py-2 text-gray-soft">Row</th>
                <th className="px-3 py-2 text-gray-soft">Name</th>
                <th className="px-3 py-2 text-gray-soft">SKU</th>
                <th className="px-3 py-2 text-gray-soft">Brand</th>
                <th className="px-3 py-2 text-gray-soft">Price</th>
                <th className="px-3 py-2 text-gray-soft">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {preview.rows.map((row) => (
                <tr key={row.rowNumber} className={row.errors.length > 0 ? "bg-red-400/5" : ""}>
                  <td className="px-3 py-2 text-gray-soft">{row.rowNumber}</td>
                  <td className="px-3 py-2 text-ink">{String(row.raw.name ?? "")}</td>
                  <td className="px-3 py-2 text-gray-soft">{String(row.raw.sku ?? "")}</td>
                  <td className="px-3 py-2 text-gray-soft">{String(row.raw.brand ?? "")}</td>
                  <td className="px-3 py-2 text-gray-soft">{String(row.raw.priceAmount ?? "")}</td>
                  <td className="px-3 py-2">
                    {row.errors.length === 0 ? (
                      <span className="text-emerald-400">OK</span>
                    ) : (
                      <span className="text-red-400" title={row.errors.join("; ")}>
                        {row.errors[0]}
                        {row.errors.length > 1 ? ` +${row.errors.length - 1} more` : ""}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
