import type { Metadata } from "next";
import {
  AboutConcept,
  AboutHero,
  AboutPhilosophy,
  AboutSpace,
  AboutTeam,
} from "@/components/sections/AboutSections";
import { MomentsGallery } from "@/components/sections/MomentsGallery";
import { PageShell } from "@/components/sections/PageShell";
import { VisitBanner } from "@/components/sections/VisitBanner";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { ImageStrip } from "@/components/ui/ImageStrip";
import { StaticPhotos } from "@/components/ui/StaticPhotos";
import { getAbout, getHiddenSections, getSite } from "@/lib/api";
import { seoMetadata } from "@/lib/seo";

// The page's CMS content is cached for only seconds (see `cacheLife` in lib/api.ts) so edits show up quickly, which keeps it out of
// the static shell. Say so explicitly instead of letting `next dev` flag the route as a "Blocking Route".
export const instant = false;

// Title and description come from the CMS (SEO & share previews); these are the fallback.
export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("about", {
    title: "Our Story & Sanctuary | Savana Spa & Salon",
    description:
      "Meet Savana Spa & Salon: a premium spa and beauty destination in Jungut Batu, Nusa Lembongan, blending Balinese tradition with modern care.",
  });
}

/** Gallery filter chips: "All" plus every `media_assets.tag` used by a gallery photo. */
function galleryTags(images: { tag: string }[]): string[] {
  const tags = [...new Set(images.map((i) => i.tag).filter(Boolean))];
  return ["All", ...tags.map((t) => t.replace(/(^|\s)\S/g, (c) => c.toUpperCase()))];
}

export default async function AboutPage() {
  const [about, site, hidden] = await Promise.all([getAbout(), getSite(), getHiddenSections()]);
  const concepts: AccordionItem[] = about.highlights.items;
  // Sections switched off in the CMS ("Hide section") are skipped; their content stays saved.
  const shows = (section: string) => !hidden.includes(`about:${section}`);
  // The photo strip beside the accordion shows still when its slider is switched off in the CMS.
  const stripSlider = !hidden.includes("slider:about-strip");

  return (
    <PageShell active="/about">
      <AboutHero hero={about.hero} />
      {shows("philosophy") && (
        <Reveal>
          <AboutPhilosophy {...about.philosophy} logo={site.logo} />
        </Reveal>
      )}
      {shows("highlights") && (
        <Reveal>
          <AboutConcept
            title={about.highlights.title}
            media={
              about.strip.length === 0 ? null : stripSlider ? (
                <ImageStrip images={about.strip} />
              ) : (
                <StaticPhotos photos={about.strip} className="max-w-[548px]" />
              )
            }
          >
            <Accordion items={concepts} className="w-full" />
          </AboutConcept>
        </Reveal>
      )}
      {shows("team") && (
        <Reveal>
          <AboutTeam {...about.team} />
        </Reveal>
      )}
      {shows("space") && (
        <Reveal>
          <AboutSpace {...about.place} />
        </Reveal>
      )}
      {shows("gallery") && (
        <Reveal>
          <MomentsGallery
            heading={about.gallery.title}
            tags={galleryTags(about.gallery.images)}
            images={about.gallery.images}
            paginated
          />
        </Reveal>
      )}
      {shows("banner") && (
        <Reveal>
          <VisitBanner />
        </Reveal>
      )}
    </PageShell>
  );
}
