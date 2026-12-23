import type { Metadata } from "next";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { SpecialOffer } from "@/components/sections/SpecialOffer";
import { Treatments } from "@/components/sections/Treatments";
import { VisitCta } from "@/components/sections/VisitCta";
import { Reveal } from "@/components/ui/Reveal";
import { getHiddenSections } from "@/lib/api";
import { seoMetadata } from "@/lib/seo";

// The page's CMS content is cached for only seconds (see `cacheLife` in lib/api.ts) so edits show up quickly, which keeps it out of
// the static shell. Say so explicitly instead of letting `next dev` flag the route as a "Blocking Route".
export const instant = false;

// The home page used the root layout's title and description; those are the fallback here.
export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("home", {
    title: "Savana Spa & Salon | Nusa Lembongan",
    description:
      "Refined massage and beauty treatments in the heart of Jungut Batu, Nusa Lembongan. Your complete wellness destination to unwind after island adventures.",
  });
}

export default async function Home() {
  // Sections switched off in the CMS ("Hide section") are skipped; their content stays saved.
  const hidden = await getHiddenSections();
  const shows = (section: string) => !hidden.includes(`home:${section}`);

  return (
    <main className="flex w-full flex-col items-start overflow-x-clip">
      <Hero />
      {shows("marquee") && <Marquee />}
      {shows("treatments") && (
        <Reveal>
          <Treatments />
        </Reveal>
      )}
      {shows("offer") && (
        <Reveal>
          <SpecialOffer />
        </Reveal>
      )}
      {(shows("visit") || shows("gallery")) && (
        <Reveal>
          <VisitCta showCta={shows("visit")} showGallery={shows("gallery")} slider={!hidden.includes("slider:home-gallery")} />
        </Reveal>
      )}
      <Footer />
    </main>
  );
}
