"use client";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  selected?: Set<string>;
  onToggleRow?: (id: string) => void;
  onToggleAll?: () => void;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable = false,
  selected,
  onToggleRow,
  onToggleAll,
}: DataTableProps<T>) {
  const allSelected = selectable && rows.length > 0 && rows.every((r) => selected?.has(rowKey(r)));

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-ink/10 text-left">
            {selectable && (
              <th className="w-10 px-4 py-3">
                <Checkbox checked={allSelected} onChange={() => onToggleAll?.()} />
              </th>
            )}
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3 text-xs font-medium text-gray-soft uppercase tracking-wide ${col.className ?? ""}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/5">
          {rows.map((row) => {
            const id = rowKey(row);
            return (
              <tr key={id} className="hover:bg-ink/[0.02] transition-colors">
                {selectable && (
                  <td className="px-4 py-3">
                    <Checkbox checked={Boolean(selected?.has(id))} onChange={() => onToggleRow?.(id)} />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle ${col.className ?? ""}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
        checked ? "border-gold bg-gold" : "border-ink/25 hover:border-ink/50"
      }`}
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
          <path d="M2 6l3 3 5-6" stroke="#050505" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
