import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { FeaturedCollections } from "@/components/sections/featured-collections";
import { AIFinderTeaser } from "@/components/sections/ai-finder-teaser";
import { BestSellers } from "@/components/sections/best-sellers";
import { WhyRago } from "@/components/sections/why-rago";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <FeaturedCollections />
        <AIFinderTeaser />
        <BestSellers />
        <WhyRago />
      </main>
      <Footer />
    </>
  );
}
