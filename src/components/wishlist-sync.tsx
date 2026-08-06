"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { getWishlist, setWishlist } from "@/lib/wishlist";

/**
 * Mounted once near the root (see layout.tsx). Guests never hit the
 * network here — the wishlist stays exactly as localStorage-only as
 * before. Signed-in users get a one-time merge with their server
 * wishlist on login, then every local change is pushed to the server.
 */
export function WishlistSync() {
  const { status } = useSession();
  const mergedForSession = useRef(false);

  useEffect(() => {
    if (status !== "authenticated" || mergedForSession.current) return;
    mergedForSession.current = true;

    fetch("/api/wishlist")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { productIds?: string[] } | null) => {
        if (!data?.productIds) return;
        const merged = Array.from(new Set([...getWishlist(), ...data.productIds]));
        setWishlist(merged);
      })
      .catch(() => {
        // server wishlist unreachable — keep whatever is in localStorage
      });
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const sync = () => {
      fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: getWishlist() }),
      }).catch(() => {
        // best-effort sync — localStorage remains the source of truth on failure
      });
    };
    window.addEventListener("rago-wishlist-change", sync);
    return () => window.removeEventListener("rago-wishlist-change", sync);
  }, [status]);

  return null;
}
