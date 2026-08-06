import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

const PILLARS = [
  {
    title: "Craftsmanship",
    body: "Every case is cased and finished by hand, inspected under magnification before it ships.",
  },
  {
    title: "Premium Quality",
    body: "Sapphire crystal, genuine leather, and grade 5 titanium — no plated shortcuts.",
  },
  {
    title: "AI Styling",
    body: "RAGO's concierge matches pieces to your outfit using real menswear rules, not randomness.",
  },
  {
    title: "Warranty",
    body: "A 3-year international movement warranty on every piece, no receipt-hunting required.",
  },
  {
    title: "Free Shipping",
    body: "Insured, signature-required shipping on every order — no minimum.",
  },
];

export function WhyRago() {
  return (
    <section id="why-rago" className="relative py-32 sm:py-40 bg-obsidian-soft border-y border-ink/10">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <SectionHeading
          eyebrow="Why RAGO"
          title="Built like a watch house. Backed like a tech company."
        />

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.title} delay={i * 0.08}>
              <div className="border-t border-gold/40 pt-6">
                <h3 className="font-serif text-lg text-ink">{pillar.title}</h3>
                <p className="mt-3 text-sm text-gray-soft leading-relaxed">{pillar.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
