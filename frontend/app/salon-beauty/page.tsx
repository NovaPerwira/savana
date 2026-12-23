import type { Metadata } from "next";
import { ServicePage } from "@/components/sections/ServicePage";
import { getServicePage } from "@/lib/api";
import { seoMetadata } from "@/lib/seo";

// The page's CMS content is cached for only seconds (see `cacheLife` in lib/api.ts) so edits show up quickly, which keeps it out of
// the static shell. Say so explicitly instead of letting `next dev` flag the route as a "Blocking Route".
export const instant = false;

// Title and description come from the CMS (SEO & share previews); these are the fallback.
export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("salon-beauty", {
    title: "Salon & Beauty | Savana Spa & Salon",
    description:
      "Hair treatments, island braiding, manicure and pedicure, beauty facials, waxing and body scrubs at Savana Spa & Salon in Jungut Batu, Nusa Lembongan.",
  });
}

// Hero, highlights and the price menu come from the CMS page with `salon_hero.page_slug = salon-beauty`.
export default async function SalonBeautyPage() {
  const page = await getServicePage("salon-beauty");
  return <ServicePage active="/salon-beauty" {...page} />;
}
