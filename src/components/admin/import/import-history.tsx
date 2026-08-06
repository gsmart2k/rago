"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import { ConfirmDialog } from "@/components/admin/ui/confirm-dialog";
import { rollbackImport } from "@/app/admin/import/actions";

interface ImportJobRow {
  id: string;
  fileName: string;
  format: string;
  status: string;
  totalRows: number;
  successRows: number;
  errorRows: number;
  createdAt: string;
  createdBy: { name: string | null; email: string } | null;
}

export function ImportHistory({ jobs }: { jobs: ImportJobRow[] }) {
  const [rollingBack, setRollingBack] = useState<ImportJobRow | null>(null);

  if (jobs.length === 0) {
    return <p className="text-sm text-gray-soft px-4 py-6">No imports yet.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-ink/5">
        {jobs.map((job) => (
          <li key={job.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm text-ink">{job.fileName}</p>
              <p className="text-xs text-gray-soft">
                {job.successRows}/{job.totalRows} imported · {job.createdBy?.name ?? job.createdBy?.email ?? "Unknown"} ·{" "}
                {new Date(job.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={job.status} />
              {job.status === "COMPLETED" && job.successRows > 0 && (
                <button
                  onClick={() => setRollingBack(job)}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Rollback
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {rollingBack && (
        <ConfirmDialog
          title={`Rollback "${rollingBack.fileName}"?`}
          description={`This deletes all ${rollingBack.successRows} products created by this import.`}
          confirmLabel="Rollback"
          danger
          onClose={() => setRollingBack(null)}
          onConfirm={async () => {
            try {
              await rollbackImport(rollingBack.id);
              toast.success("Import rolled back");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Rollback failed.");
            }
            setRollingBack(null);
          }}
        />
      )}
    </>
  );
}
