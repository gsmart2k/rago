export type Occasion =
  | "Business"
  | "Casual"
  | "Formal Event"
  | "Date Night"
  | "Everyday Luxury";

export type StylePreference =
  | "Minimal"
  | "Classic"
  | "Sport Luxury"
  | "Vintage"
  | "Modern";

export type Metal = "Gold" | "Silver" | "Black" | "Rose Gold";

export interface OutfitColor {
  id: string;
  name: string;
  hex: string;
}

export interface StyleAnswers {
  occasion: Occasion | null;
  shirt: string | null;
  pants: string | null;
  shoes: string | null;
  style: StylePreference | null;
  imageDataUrl: string | null;
}

