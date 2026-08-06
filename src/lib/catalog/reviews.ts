import type { ProductReview } from "./types";

export const REVIEWS_BY_PRODUCT: Record<string, ProductReview[]> = {
  sovereign: [
    {
      id: "rev-sov-1",
      author: "D. Alaba",
      rating: 5,
      title: "Exactly what I wanted for the office",
      body: "Wears lighter than it looks in photos. Gets compliments in meetings without trying too hard.",
      date: "2026-05-14",
      verified: true,
    },
    {
      id: "rev-sov-2",
      author: "M. Chen",
      rating: 5,
      title: "Champagne dial is the move",
      body: "Went back and forth on gold vs steel for weeks — the champagne finish splits the difference perfectly.",
      date: "2026-04-02",
      verified: true,
    },
  ],
  architect: [
    {
      id: "rev-arc-1",
      author: "J. Okafor",
      rating: 5,
      title: "Wore it to my own wedding",
      body: "The ivory dial matched better than I expected against a white shirt. Strap broke in fast.",
      date: "2026-03-21",
      verified: true,
    },
  ],
  regent: [
    {
      id: "rev-reg-1",
      author: "T. Novak",
      rating: 4,
      title: "Heavier than expected, in a good way",
      body: "The black steel finish holds up well. Docked one star only because the clasp took adjusting.",
      date: "2026-02-11",
      verified: true,
    },
  ],
  heritage: [
    {
      id: "rev-her-1",
      author: "S. Whitfield",
      rating: 5,
      title: "Hand-winding is part of the appeal",
      body: "Didn't expect to enjoy the daily wind but it's become a small ritual. Dial color is gorgeous in person.",
      date: "2026-01-30",
      verified: true,
    },
  ],
  statesman: [
    {
      id: "rev-stm-1",
      author: "R. Beaumont",
      rating: 5,
      title: "Integrated bracelet feels premium",
      body: "No gaps, no rattle. This is the one piece in my collection I never have to think about.",
      date: "2026-06-02",
      verified: true,
    },
  ],
  meridien: [
    {
      id: "rev-mer-1",
      author: "A. Lindström",
      rating: 5,
      title: "Titanium was the right call",
      body: "I fly weekly and forget I'm wearing it. The GMT function has already saved me twice.",
      date: "2026-05-28",
      verified: true,
    },
  ],
};
