import type { Occasion, OutfitColor, StylePreference } from "./types";

export const OCCASIONS: Occasion[] = [
  "Business",
  "Casual",
  "Formal Event",
  "Date Night",
  "Everyday Luxury",
];

export const STYLE_PREFERENCES: StylePreference[] = [
  "Minimal",
  "Classic",
  "Sport Luxury",
  "Vintage",
  "Modern",
];

export const OUTFIT_COLORS: OutfitColor[] = [
  { id: "obsidian", name: "Obsidian", hex: "#0A0A0A" },
  { id: "ivory", name: "Ivory", hex: "#F3EEE3" },
  { id: "navy", name: "Navy", hex: "#1B2436" },
  { id: "camel", name: "Camel", hex: "#B08B5A" },
  { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
  { id: "burgundy", name: "Burgundy", hex: "#5A1F27" },
  { id: "stone", name: "Stone", hex: "#C9C2B4" },
  { id: "olive", name: "Olive", hex: "#565B3F" },
  { id: "blush", name: "Blush", hex: "#D9B8AE" },
  { id: "white", name: "White", hex: "#FFFFFF" },
];
