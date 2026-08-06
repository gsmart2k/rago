"use client";

import { Reveal } from "@/components/motion/reveal";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { LuxuryButton } from "@/components/ui/luxury-button";

export function AIFinderTeaser() {
  return (
    <section className="relative py-28 sm:py-36 bg-obsidian-soft border-y border-ink/10 overflow-hidden">
      <div className="grain-overlay" />
      <div className="mx-auto max-w-5xl px-6 sm:px-8 relative">
        <div className="grid lg:grid-cols-[auto_1fr] items-center gap-10 lg:gap-16">
          <Reveal className="mx-auto lg:mx-0 h-28 w-28 sm:h-36 sm:w-36 opacity-90">
            <WatchGlyph />
          </Reveal>

          <div className="text-center lg:text-left">
            <Reveal>
              <span className="text-[11px] uppercase tracking-luxury text-gold">
                RAGO Concierge
              </span>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-4 font-serif text-3xl sm:text-4xl md:text-5xl text-ink leading-[1.1] text-balance">
                Not sure which watch fits your style?
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-gray-soft leading-relaxed">
                Answer a few questions about your outfit and occasion, and RAGO&rsquo;s AI stylist
                will match you to three pieces from the collection — grounded in real menswear
                styling rules, not guesswork.
              </p>
            </Reveal>
            <Reveal delay={0.3} className="mt-8">
              <LuxuryButton href="/ai-watch-finder" size="md">
                Find My Watch
              </LuxuryButton>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
