import { HeroCard } from "components/homepage/hero-card";
import { Marquee } from "components/homepage/marquee";
import { ShopByMake } from "components/homepage/shop-by-make";
import { Atelier } from "components/homepage/atelier";
import { CatalogueChapter } from "components/homepage/catalogue-chapter";
import { getProductCounts } from "lib/commerce";

export const metadata = {
  description:
    "Aftermarket exhausts and performance parts for Mercedes-AMG, BMW, Audi, Porsche and McLaren. Based in Greater Vancouver, BC, with free shipping worldwide.",
  openGraph: {
    type: "website",
  },
};

export default async function HomePage() {
  const counts = await getProductCounts();

  return (
    <div style={{ background: 'var(--color-gw-bone)' }}>
      <HeroCard />

      <ShopByMake />

      {/* Horizontal slide to the category cards */}
      <CatalogueChapter counts={counts} />

      {/* Atelier flows straight in */}
      <Atelier productCount={counts.total} />

      <Marquee
        items={["Downpipes", "Catback Exhausts", "Headers", "Resonator Deletes"]}
        reverse
      />
    </div>
  );
}
