"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden mt-8 px-4 py-2 text-sm rounded-md bg-obsidian text-white hover:bg-obsidian/80 transition-colors"
    >
      Print
    </button>
  );
}
