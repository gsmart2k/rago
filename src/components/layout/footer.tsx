import Link from "next/link";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Watches", href: "/shop" },
      { label: "Collections", href: "/collections" },
      { label: "AI Watch Finder", href: "/ai-watch-finder" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Cart", href: "/cart" },
      { label: "Profile", href: "/profile" },
      { label: "Why RAGO", href: "/#why-rago" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-surface">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12 py-16">
        <div className="flex flex-col lg:flex-row justify-between gap-14">
          <div className="max-w-sm">
            <span className="font-serif text-3xl tracking-luxury text-ink">
              RAGO
            </span>
            <p className="mt-4 text-sm text-gray-soft leading-relaxed">
              Wear Confidence. RAGO is a luxury watch house with an AI
              concierge built into every part of the shopping experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-16">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-4">
                <span className="text-[11px] uppercase tracking-luxury text-gold">
                  {col.title}
                </span>
                <div className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-sm text-gray-soft hover:text-ink transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hairline mt-14 mb-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-soft/70 uppercase tracking-luxury">
          <span>&copy; {new Date().getFullYear()} RAGO. All rights reserved.</span>
          <span>Wear Confidence.</span>
        </div>
      </div>
    </footer>
  );
}
