"use client";

import { motion } from "framer-motion";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { WatchGlyph } from "@/components/icons/watch-glyph";

export function Hero() {
  return (
    <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-surface">
      <div className="grain-overlay" />

      {/* Ambient concentric rings — abstract, achromatic, no gradients */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="relative h-[140vmin] w-[140vmin] max-w-none">
          <div className="absolute inset-0 rounded-full border border-ink/[0.04]" />
          <div className="absolute inset-[8%] rounded-full border border-ink/[0.05]" />
          <div className="absolute inset-[16%] rounded-full border border-ink/[0.04]" />
        </div>
      </div>

      <motion.div
        className="absolute right-[6%] top-1/2 -translate-y-1/2 hidden lg:block h-[420px] w-[420px] opacity-[0.35]"
        initial={{ opacity: 0, rotate: -8 }}
        animate={{ opacity: 0.35, rotate: 0 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <WatchGlyph strokeColor="#C6A15B" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 flex flex-col items-center text-center">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-[11px] uppercase tracking-luxury text-gold mb-8"
        >
          Luxury Watches, Styled by AI
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-7xl sm:text-8xl md:text-9xl tracking-[0.05em] text-ink"
        >
          RAGO
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 font-display italic text-2xl sm:text-3xl text-champagne"
        >
          Wear Confidence.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 max-w-xl text-base sm:text-lg text-gray-soft leading-relaxed text-balance"
        >
          A luxury watch house with an AI concierge built in — shop the
          collection, or let RAGO match you to the piece that fits.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 flex flex-col sm:flex-row items-center gap-5"
        >
          <LuxuryButton href="/shop" size="lg">
            Shop The Collection
          </LuxuryButton>
          <LuxuryButton href="/ai-watch-finder" variant="ghost" size="lg">
            Find My Watch
          </LuxuryButton>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <span className="text-[10px] uppercase tracking-luxury text-gray-soft">
          Scroll
        </span>
        <motion.span
          animate={{ scaleY: [0.3, 1, 0.3] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="h-10 w-px bg-gold/50 origin-top"
        />
      </motion.div>
    </section>
  );
}
