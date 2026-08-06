import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { getAllCollections, getProductsByCollection } from "@/lib/catalog/server";

export async function FeaturedCollections() {
  const collections = await getAllCollections();
  const featured = collections.slice(0, 4);
  const counts = await Promise.all(
    featured.map((collection) => getProductsByCollection(collection.slug))
  );

  return (
    <section className="relative py-32 sm:py-40 bg-surface">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          eyebrow="The Collections"
          title="Curated for the moment, not just the outfit."
          description="Six collections, each built around where you're actually wearing the watch."
        />

        <div className="mt-16 grid sm:grid-cols-2 gap-6">
          {featured.map((collection, i) => {
            const count = counts[i].length;
            return (
              <Reveal key={collection.id} delay={i * 0.08}>
                <Link
                  href={`/collections/${collection.slug}`}
                  className="group relative flex items-center justify-between gap-6 border border-ink/10 hover:border-ink/25 p-8 sm:p-10 transition-colors duration-500 overflow-hidden"
                >
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-ink group-hover:text-gold transition-colors">
                      {collection.name}
                    </h3>
                    <p className="mt-3 max-w-xs text-sm text-gray-soft leading-relaxed">
                      {collection.description}
                    </p>
                    <span className="mt-5 inline-block text-[10px] uppercase tracking-luxury text-gray-soft">
                      {count} {count === 1 ? "Piece" : "Pieces"}
                    </span>
                  </div>
                  <div
                    className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 opacity-70 transition-transform duration-700 group-hover:scale-110"
                  >
                    <WatchGlyph strokeColor={collection.accent} />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.3} className="mt-12 flex justify-center">
          <Link
            href="/collections"
            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-gold transition-colors border-b border-transparent hover:border-gold pb-1"
          >
            View All Collections
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
