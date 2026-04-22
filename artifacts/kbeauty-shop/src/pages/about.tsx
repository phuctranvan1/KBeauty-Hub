import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";

export default function About() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-serif mb-6">Our Story</h1>
          <p className="text-lg text-muted-foreground uppercase tracking-widest">숨 (Soomu) — Breath</p>
        </div>

        <div className="aspect-[21/9] w-full overflow-hidden rounded-2xl mb-16 bg-muted">
          <img src="/images/about-story.png" alt="Hanji paper and peony" className="w-full h-full object-cover" />
        </div>

        <div className="prose prose-lg mx-auto prose-headings:font-serif prose-headings:font-medium prose-p:text-muted-foreground prose-p:leading-relaxed">
          <h2>The Meaning of 숨</h2>
          <p>
            In Korean, "숨" (soom) translates to breath. It represents the vital energy that sustains us, the quiet moment of pause, and the rhythm of life. We founded Soomu with the belief that your skincare ritual should feel exactly like that—a deep, restoring breath for your skin and your mind.
          </p>

          <div className="my-12 border-l-2 border-primary pl-6 py-2 italic text-xl font-serif text-foreground/90">
            "We don't believe in fighting your skin. We believe in nurturing it back to its natural state of balance."
          </div>

          <h2>The Seoul Standard</h2>
          <p>
            Our curation process is rigorous. We travel to Seoul frequently to meet with formulators, dermatologists, and brand founders. We bypass the hype and focus on efficacy, gentleness, and innovation. If a product contains unnecessary sensitizers, harsh physical exfoliants, or makes empty promises, it doesn't make it to our shelves.
          </p>

          <h2>Sustainability Commitments</h2>
          <p>
            True beauty respects the environment. We are committed to reducing our footprint through several initiatives:
          </p>
          <ul>
            <li><strong>Minimal Packaging:</strong> We ship using recycled and recyclable materials, avoiding single-use plastics wherever possible.</li>
            <li><strong>Carbon Neutral Shipping:</strong> We offset the carbon emissions of every order shipped.</li>
            <li><strong>Ethical Sourcing:</strong> We partner with brands that prioritize sustainable ingredient sourcing and cruelty-free testing.</li>
          </ul>

          <div className="mt-16 text-center">
            <h3 className="font-serif text-2xl mb-6">Begin Your Ritual</h3>
            <Link href="/shop" className="inline-block bg-foreground text-background px-8 py-3 rounded-none hover:bg-foreground/90 transition-colors uppercase tracking-widest text-sm font-medium">
              Explore Our Curation
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
