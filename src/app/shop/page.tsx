import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ShopClient } from "@/components/shop/shop-client";
import { getAllBrands, getAllCategories, getAllProducts } from "@/lib/catalog/server";

export const metadata = { title: "Shop — RAGO" };

export default async function ShopPage() {
  const [products, brands, categories] = await Promise.all([
    getAllProducts(),
    getAllBrands(),
    getAllCategories(),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-36 pb-24 px-6 sm:px-8 lg:px-12 bg-surface">
        <ShopClient products={products} brands={brands} categories={categories} />
      </main>
      <Footer />
    </>
  );
}
