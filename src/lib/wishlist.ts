const WISHLIST_KEY = "rago_wishlist";

export function getWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(WISHLIST_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function isWishlisted(productId: string): boolean {
  return getWishlist().includes(productId);
}

export function toggleWishlist(productId: string): string[] {
  const current = getWishlist();
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  setWishlist(next);
  return next;
}

/** Overwrites the local wishlist wholesale — used to merge in the server copy on sign-in. */
export function setWishlist(ids: string[]): void {
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("rago-wishlist-change"));
}
