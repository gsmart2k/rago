import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/lib/cart-context";
import { WishlistSync } from "@/components/wishlist-sync";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "RAGO — Luxury Watches, Styled by AI.",
  description:
    "RAGO is a luxury watch house with an AI concierge built in. Shop the collection, or let RAGO's Watch Finder match you to the piece that fits your style and occasion.",
  metadataBase: new URL("https://rago.ai"),
  openGraph: {
    title: "RAGO — Luxury Watches, Styled by AI.",
    description:
      "Shop RAGO's collection, or let the AI Watch Finder match you to the piece that fits your style.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved theme before paint so there's no dark->light
            flash. Dark is the default (no attribute needed) — this only
            ever needs to add data-theme="light". */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('rago_theme')==='light'){document.documentElement.dataset.theme='light'}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-ink selection:bg-gold selection:text-obsidian">
        <SessionProvider>
          <CartProvider>
            <WishlistSync />
            {children}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
