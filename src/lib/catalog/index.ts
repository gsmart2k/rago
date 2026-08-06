// Client-safe barrel: types and pure formatting helpers only. Anything that
// touches the database lives in ./server (Server Components / Route
// Handlers) or is fetched via lib/catalog-client.ts (Client Components).
export * from "./types";
export { priceLabel } from "./format";
