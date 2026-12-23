import type { Metadata } from "next";
import { ServicePage } from "@/components/sections/ServicePage";
import { getServicePage } from "@/lib/api";
import { seoMetadata } from "@/lib/seo";

// The page's CMS content is cached for only seconds (see `cacheLife` in lib/api.ts) so edits show up quickly, which keeps it out of
// the static shell. Say so explicitly instead of letting `next dev` flag the route as a "Blocking Route".
export const instant = false;

// Title and description come from the CMS (SEO & share previews); these are the fallback.
export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("family-kids", {
    title: "Kids Treatments | Savana Spa & Salon",
    description:
      "Kids nail, kids massage and kids scrub treatments in a family-friendly setting at Savana Spa & Salon, Nusa Lembongan.",
  });
}

// Hero, highlights and the price menu come from the CMS page with `salon_hero.page_slug = family-kids`.
export default async function FamilyKidsPage() {
  const page = await getServicePage("family-kids");
  return <ServicePage active="/family-kids" {...page} />;
}
