"use server";

import * as XLSX from "xlsx";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin/guard";
import { getExistingSkusAndSlugs, resolveBrandsAndCategories } from "@/lib/admin/import";
import { uniqueSlug } from "@/lib/admin/products";
import { validateImportRow, rowSlug, rowSku } from "@/lib/admin/import-schema";
import { STRAP_LABEL_TO_ENUM, MOVEMENT_LABEL_TO_ENUM } from "@/lib/admin/enum-maps";
import type { StrapType, Movement, ProductStatus } from "@/generated/prisma/client";

/** Best-effort: fetch an external image URL from a CSV row and run it through
 * the same resize/optimize pipeline as the manual uploader. Never throws —
 * a bad image URL shouldn't fail the whole row. */
async function importRemoteImage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.startsWith("image/")) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    const targetDir = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(targetDir, { recursive: true });
    const fileName = `${randomUUID()}.webp`;

    const optimized = await sharp(buffer)
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    await writeFile(path.join(targetDir, fileName), optimized);
    return `/uploads/products/${fileName}`;
  } catch {
    return null;
  }
}

export interface PreviewRow {
  rowNumber: number;
  raw: Record<string, unknown>;
  errors: string[];
  isDuplicate: boolean;
}

export interface PreviewResult {
  fileName: string;
  format: string;
  rows: PreviewRow[];
  validCount: number;
  errorCount: number;
  duplicateCount: number;
}

function detectFormat(fileName: string): "csv" | "xlsx" | "json" {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".json")) return "json";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  return "csv";
}

export async function previewImport(formData: FormData): Promise<PreviewResult | { error: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "No file uploaded." };

  const format = detectFormat(file.name);
  let records: Record<string, unknown>[];

  try {
    if (format === "json") {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("JSON file must contain an array of product objects.");
      records = parsed;
    } else {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      records = XLSX.utils.sheet_to_json(sheet, { defval: "" });
    }
  } catch (err) {
    return { error: err instanceof Error ? `Could not parse file: ${err.message}` : "Could not parse file." };
  }

  if (records.length === 0) return { error: "The file has no rows." };
  if (records.length > 500) return { error: "Import is limited to 500 rows at a time." };

  const { skus: existingSkus, slugs: existingSlugs } = await getExistingSkusAndSlugs();
  const seenSkus = new Set<string>();
  const seenSlugs = new Set<string>();

  const rows: PreviewRow[] = records.map((raw, i) => {
    const errors = validateImportRow(raw);
    const sku = rowSku(raw);
    const slug = rowSlug(raw);

    let isDuplicate = false;
    if (sku) {
      if (existingSkus.has(sku) || seenSkus.has(sku)) {
        errors.push(`Duplicate SKU "${sku}"`);
        isDuplicate = true;
      }
      seenSkus.add(sku);
    }
    if (slug) {
      if (existingSlugs.has(slug) || seenSlugs.has(slug)) {
        errors.push(`Duplicate slug "${slug}"`);
        isDuplicate = true;
      }
      seenSlugs.add(slug);
    }

    return { rowNumber: i + 2, raw, errors, isDuplicate }; // +2: header row + 1-indexing
  });

  return {
    fileName: file.name,
    format,
    rows,
    validCount: rows.filter((r) => r.errors.length === 0).length,
    errorCount: rows.filter((r) => r.errors.length > 0).length,
    duplicateCount: rows.filter((r) => r.isDuplicate).length,
  };
}

function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function str(value: unknown): string {
  return value === null || value === undefined ? "" : String(value).trim();
}

export interface ConfirmImportResult {
  jobId: string;
  created: number;
  skipped: number;
}

/** Re-validates server-side (never trust the client round-trip alone) and writes the valid rows. */
export async function confirmImport(fileName: string, format: string, rows: PreviewRow[]): Promise<ConfirmImportResult> {
  const session = await requireAdmin();

  const { brands, categories, collections } = await resolveBrandsAndCategories();
  const brandByName = new Map(brands.map((b) => [b.name.toLowerCase(), b.id]));
  const categoryByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const collectionByName = new Map(collections.map((c) => [c.name.toLowerCase(), c.id]));

  const createdIds: string[] = [];
  let skipped = 0;
  const rowErrors: { row: number; message: string }[] = [];

  for (const row of rows) {
    const errors = validateImportRow(row.raw);
    if (errors.length > 0 || row.isDuplicate) {
      skipped += 1;
      rowErrors.push({ row: row.rowNumber, message: errors.join("; ") || "Duplicate" });
      continue;
    }

    const brandId = brandByName.get(str(row.raw.brand).toLowerCase());
    if (!brandId) {
      skipped += 1;
      rowErrors.push({ row: row.rowNumber, message: `Unknown brand "${str(row.raw.brand)}"` });
      continue;
    }

    const categoryNames = str(row.raw.categories).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const categoryIds = categoryNames.map((n) => categoryByName.get(n)).filter((id): id is string => Boolean(id));
    if (categoryIds.length === 0) {
      skipped += 1;
      rowErrors.push({ row: row.rowNumber, message: `No recognized categories in "${str(row.raw.categories)}"` });
      continue;
    }

    const collectionNames = str(row.raw.collections).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const collectionIds = collectionNames.map((n) => collectionByName.get(n)).filter((id): id is string => Boolean(id));

    const slug = await uniqueSlug(rowSlug(row.raw));
    const sku = rowSku(row.raw);
    const imageUrl = str(row.raw.imageUrl) ? await importRemoteImage(str(row.raw.imageUrl)) : null;

    try {
      const product = await prisma.product.create({
        data: {
          id: slug,
          slug,
          name: str(row.raw.name),
          brandId,
          collections: { connect: collectionIds.map((id) => ({ id })) },
          categories: { connect: categoryIds.map((id) => ({ id })) },
          ...(imageUrl ? { images: { create: [{ url: imageUrl, alt: str(row.raw.name), position: 0 }] } } : {}),
          styleTags: [],
          metal: str(row.raw.metal),
          caseMaterial: str(row.raw.caseMaterial),
          caseSize: str(row.raw.caseSize),
          dialColor: str(row.raw.dialColor),
          strapType: (STRAP_LABEL_TO_ENUM[str(row.raw.strapType)] as StrapType) ?? "LEATHER",
          strapColor: str(row.raw.strapColor),
          movement: (MOVEMENT_LABEL_TO_ENUM[str(row.raw.movement)] as Movement) ?? "AUTOMATIC",
          waterResistance: str(row.raw.waterResistance),
          personality: [],
          priceAmount: num(row.raw.priceAmount),
          compareAtAmount: row.raw.compareAtAmount ? num(row.raw.compareAtAmount) : null,
          sku,
          stockQuantity: row.raw.stockQuantity ? num(row.raw.stockQuantity) : 0,
          inStock: (row.raw.stockQuantity ? num(row.raw.stockQuantity) : 0) > 0,
          accentColor: "#C6A15B",
          bgTone: "OBSIDIAN",
          description: str(row.raw.description),
          craftsmanship: str(row.raw.craftsmanship),
          materials: str(row.raw.materials),
          perfectFor: [],
          status: (["DRAFT", "PUBLISHED", "ARCHIVED"].includes(str(row.raw.status).toUpperCase())
            ? str(row.raw.status).toUpperCase()
            : "DRAFT") as ProductStatus,
        },
      });
      createdIds.push(product.id);
    } catch (err) {
      skipped += 1;
      rowErrors.push({ row: row.rowNumber, message: err instanceof Error ? err.message : "Failed to create product" });
    }
  }

  const job = await prisma.importJob.create({
    data: {
      fileName,
      format,
      status: skipped > 0 && createdIds.length === 0 ? "FAILED" : "COMPLETED",
      totalRows: rows.length,
      successRows: createdIds.length,
      errorRows: skipped,
      errors: JSON.stringify(rowErrors),
      createdProductIds: createdIds,
      createdById: session.user.id,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/admin/import");

  return { jobId: job.id, created: createdIds.length, skipped };
}

export async function rollbackImport(jobId: string) {
  await requireAdmin();

  const job = await prisma.importJob.findUnique({ where: { id: jobId } });
  if (!job) throw new Error("Import job not found.");
  if (job.status === "ROLLED_BACK") throw new Error("This import was already rolled back.");

  await prisma.$transaction([
    prisma.product.deleteMany({ where: { id: { in: job.createdProductIds } } }),
    prisma.importJob.update({ where: { id: jobId }, data: { status: "ROLLED_BACK" } }),
  ]);

  revalidatePath("/admin/products");
  revalidatePath("/admin/import");
}
