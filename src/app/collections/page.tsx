import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WatchGlyph } from "@/components/icons/watch-glyph";
import { getAllCollections, getProductsByCollection } from "@/lib/catalog/server";

export const metadata = { title: "Collections — RAGO" };

export default async function CollectionsPage() {
  const collections = await getAllCollections();
  const productLists = await Promise.all(
    collections.map((collection) => getProductsByCollection(collection.slug))
  );

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-6xl">
          <span className="text-[11px] uppercase tracking-luxury text-gold">Collections</span>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink max-w-2xl">
            Curated for the moment, not just the outfit.
          </h1>

          <div className="mt-16 grid sm:grid-cols-2 gap-6">
            {collections.map((collection, i) => {
              const products = productLists[i];
              return (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group relative flex items-center justify-between gap-6 border border-ink/10 hover:border-ink/25 p-8 sm:p-10 transition-colors duration-500"
                >
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-ink group-hover:text-gold transition-colors">
                      {collection.name}
                    </h2>
                    <p className="mt-3 max-w-xs text-sm text-gray-soft leading-relaxed">
                      {collection.description}
                    </p>
                    <span className="mt-5 inline-block text-[10px] uppercase tracking-luxury text-gray-soft">
                      {products.length} {products.length === 1 ? "Piece" : "Pieces"}
                    </span>
                  </div>
                  <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 opacity-70 transition-transform duration-700 group-hover:scale-110">
                    <WatchGlyph strokeColor={collection.accent} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
