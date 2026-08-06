// Pure, client-safe — deliberately kept out of lib/admin/products.ts (which
// is "server-only" for its Prisma-backed queries) so client components like
// the product form can generate a slug preview without pulling in Prisma.
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
