import { ImportWizard } from "@/components/admin/import/import-wizard";
import { ImportHistory } from "@/components/admin/import/import-history";
import { listImportJobs } from "@/lib/admin/import";

export const metadata = { title: "Import Products — RAGO Admin" };

export default async function AdminImportPage() {
  const jobs = await listImportJobs();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">Import Products</h1>
        <p className="text-sm text-gray-soft mt-1">Bulk-add products from a CSV, Excel, or JSON file.</p>
      </div>

      <ImportWizard />

      <div>
        <h2 className="text-xs uppercase tracking-wide text-gray-soft mb-3">Import History</h2>
        <div className="border border-ink/10 rounded-lg bg-obsidian-soft">
          <ImportHistory
            jobs={jobs.map((j) => ({
              id: j.id,
              fileName: j.fileName,
              format: j.format,
              status: j.status,
              totalRows: j.totalRows,
              successRows: j.successRows,
              errorRows: j.errorRows,
              createdAt: j.createdAt.toISOString(),
              createdBy: j.createdBy,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
