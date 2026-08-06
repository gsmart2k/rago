import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductCard } from "@/components/ui/product-card";
import { getAllCollections, getCollection, getProductsByCollection } from "@/lib/catalog/server";

export async function generateStaticParams() {
  const collections = await getAllCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  const products = await getProductsByCollection(slug);

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/collections"
            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-ink transition-colors"
          >
            ← All Collections
          </Link>

          <h1 className="mt-6 font-serif text-4xl sm:text-5xl text-ink">{collection.name}</h1>
          <p className="mt-4 max-w-xl text-base text-gray-soft leading-relaxed">
            {collection.description}
          </p>
          <p className="mt-3 text-xs uppercase tracking-luxury text-gray-soft">
            {products.length} {products.length === 1 ? "Piece" : "Pieces"}
          </p>

          {products.length === 0 ? (
            <div className="mt-16 border border-ink/10 py-24 text-center">
              <p className="text-gray-soft">New pieces are being added to this collection.</p>
            </div>
          ) : (
            <div className="mt-14 grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
