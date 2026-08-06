// Plain string<->string maps between the app's display labels (used in
// forms and on the storefront) and the Prisma enum values. No "server-only"
// guard and no Prisma import here on purpose — this is shared by the
// client-side product form and the server actions that persist it.

export const STYLE_OPTIONS = ["Minimal", "Classic", "Sport Luxury", "Vintage", "Modern"] as const;
export const STRAP_TYPE_OPTIONS = ["Leather", "Steel", "Rubber", "Fabric"] as const;
export const MOVEMENT_OPTIONS = ["Automatic", "Manual", "Quartz"] as const;
export const BG_TONE_OPTIONS = ["obsidian", "champagne", "graphite"] as const;
export const STATUS_OPTIONS = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const STYLE_LABEL_TO_ENUM: Record<string, string> = {
  Minimal: "MINIMAL",
  Classic: "CLASSIC",
  "Sport Luxury": "SPORT_LUXURY",
  Vintage: "VINTAGE",
  Modern: "MODERN",
};
export const STYLE_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(STYLE_LABEL_TO_ENUM).map(([k, v]) => [v, k])
);

export const STRAP_LABEL_TO_ENUM: Record<string, string> = {
  Leather: "LEATHER",
  Steel: "STEEL",
  Rubber: "RUBBER",
  Fabric: "FABRIC",
};
export const STRAP_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(STRAP_LABEL_TO_ENUM).map(([k, v]) => [v, k])
);

export const MOVEMENT_LABEL_TO_ENUM: Record<string, string> = {
  Automatic: "AUTOMATIC",
  Manual: "MANUAL",
  Quartz: "QUARTZ",
};
export const MOVEMENT_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(MOVEMENT_LABEL_TO_ENUM).map(([k, v]) => [v, k])
);

export const BG_TONE_LABEL_TO_ENUM: Record<string, string> = {
  obsidian: "OBSIDIAN",
  champagne: "CHAMPAGNE",
  graphite: "GRAPHITE",
};
export const BG_TONE_ENUM_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(BG_TONE_LABEL_TO_ENUM).map(([k, v]) => [v, k])
);
