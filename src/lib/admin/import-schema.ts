import { slugify } from "./slug";

// Client-safe (no Prisma) — shared between the browser-side preview/parse
// step and the server-side re-validation that runs right before writing to
// the database. Never trust client validation alone for an import.

export const IMPORT_REQUIRED_COLUMNS = [
  "name",
  "sku",
  "priceAmount",
  "brand",
  "categories",
  "metal",
  "caseMaterial",
  "caseSize",
  "dialColor",
  "strapColor",
  "waterResistance",
  "description",
  "craftsmanship",
  "materials",
] as const;

export const IMPORT_OPTIONAL_COLUMNS = [
  "slug",
  "collections",
  "stockQuantity",
  "strapType",
  "movement",
  "status",
  "compareAtAmount",
] as const;

export interface ImportRow {
  rowNumber: number;
  raw: Record<string, unknown>;
  errors: string[];
  isDuplicate: boolean;
}

function str(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Validates one parsed row and returns the errors found — pure, no I/O. */
export function validateImportRow(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];

  if (!str(raw.name)) errors.push("Missing name");
  if (!str(raw.sku)) errors.push("Missing sku");
  if (num(raw.priceAmount) === null || (num(raw.priceAmount) ?? 0) <= 0) errors.push("priceAmount must be a positive number");
  if (!str(raw.brand)) errors.push("Missing brand");
  if (!str(raw.categories)) errors.push("Missing categories (comma-separated)");
  if (!str(raw.metal)) errors.push("Missing metal");
  if (!str(raw.caseMaterial)) errors.push("Missing caseMaterial");
  if (!str(raw.caseSize)) errors.push("Missing caseSize");
  if (!str(raw.dialColor)) errors.push("Missing dialColor");
  if (!str(raw.strapColor)) errors.push("Missing strapColor");
  if (!str(raw.waterResistance)) errors.push("Missing waterResistance");
  if (!str(raw.description)) errors.push("Missing description");
  if (!str(raw.craftsmanship)) errors.push("Missing craftsmanship");
  if (!str(raw.materials)) errors.push("Missing materials");

  return errors;
}

export function rowSlug(raw: Record<string, unknown>): string {
  const provided = str(raw.slug);
  return provided ? slugify(provided) : slugify(str(raw.name));
}

export function rowSku(raw: Record<string, unknown>): string {
  return str(raw.sku).toUpperCase();
}

export function parseCsvOrJson(fileName: string, text: string): Record<string, unknown>[] {
  if (fileName.toLowerCase().endsWith(".json")) {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error("JSON file must contain an array of product objects.");
    return data;
  }
  throw new Error("Use parseSpreadsheet() for CSV/XLSX files.");
}
