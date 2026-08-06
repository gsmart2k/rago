import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductDetailClient } from "@/components/product/product-detail-client";
import { getBrand, getProductBySlug, getRelatedProducts, getReviews } from "@/lib/catalog/server";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return (
      <>
        <Navbar />
        <main className="flex-1 pt-40 pb-24 px-6 text-center">
          <p className="text-gray-soft">That watch doesn&rsquo;t exist in the RAGO collection.</p>
          <Link href="/shop" className="mt-4 inline-block text-gold text-sm uppercase tracking-luxury">
            Back to Shop
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const [brand, reviews, related] = await Promise.all([
    getBrand(product.brandId),
    getReviews(product.id),
    getRelatedProducts(product),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-28 px-6 sm:px-8 lg:px-12 bg-surface">
        <ProductDetailClient product={product} brand={brand} reviews={reviews} related={related} />
      </main>
      <Footer />
    </>
  );
}
