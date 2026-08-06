"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCart } from "@/lib/cart-context";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "AI Watch Finder", href: "/ai-watch-finder" },
  { label: "About", href: "/#why-rago" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCart();
  const { status } = useSession();
  const accountLabel = status === "authenticated" ? "Profile" : "Sign In";
  const accountHref = status === "authenticated" ? "/profile" : "/login";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
        scrolled
          ? "bg-surface/90 backdrop-blur-md border-b border-ink/10"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12 flex items-center justify-between h-20">
        <Link
          href="/"
          className="font-serif text-2xl tracking-luxury text-ink hover:text-gold transition-colors duration-300"
        >
          RAGO
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors duration-300"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-6">
          <ThemeToggle className="text-gray-soft hover:text-ink transition-colors duration-300" />
          <Link
            href={accountHref}
            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors duration-300"
          >
            {accountLabel}
          </Link>
          <CartLink count={count} />
        </div>

        <div className="flex items-center gap-4 lg:hidden">
          <ThemeToggle className="text-gray-soft hover:text-ink transition-colors duration-300" />
          <CartLink count={count} />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex flex-col gap-1.5 items-end p-2 -mr-2"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span
              className={cn(
                "h-px bg-ink transition-all duration-300",
                menuOpen ? "w-6 translate-y-[3.5px] rotate-45" : "w-6"
              )}
            />
            <span
              className={cn(
                "h-px bg-ink transition-all duration-300",
                menuOpen ? "w-6 -translate-y-[3.5px] -rotate-45" : "w-4"
              )}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden bg-surface border-t border-ink/10 overflow-hidden"
          >
            <div className="flex flex-col px-6 py-8 gap-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-sm uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="text-sm uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
              >
                {accountLabel}
              </Link>
              <LuxuryButton
                href="/ai-watch-finder"
                size="md"
                className="mt-2 w-full"
                onClick={() => setMenuOpen(false)}
              >
                Find My Watch
              </LuxuryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function CartLink({ count }: { count: number }) {
  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-2 text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors duration-300"
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
        <path
          d="M6 8h12l-1 12H7L6 8Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[9px] font-semibold text-obsidian">
          {count > 9 ? "9+" : count}
        </span>
      )}
      <span className="hidden xl:inline">Cart</span>
    </Link>
  );
}
