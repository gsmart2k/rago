import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/ui/product-card";
import { getBestSellers } from "@/lib/catalog/server";

export async function BestSellers() {
  const bestSellers = await getBestSellers(4);

  return (
    <section className="relative py-32 sm:py-40 bg-surface">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          eyebrow="Best Sellers"
          title="The pieces people actually reach for."
          description="Ranked by rating and repeat purchases across the collection."
        />

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

        <Reveal delay={0.3} className="mt-12 flex justify-center">
          <Link
            href="/shop"
            className="text-[11px] uppercase tracking-luxury text-gray-soft hover:text-gold transition-colors border-b border-transparent hover:border-gold pb-1"
          >
            Shop All Watches
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
