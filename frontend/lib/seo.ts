import type { Metadata } from "next";
import { getSeo } from "@/lib/api";

/**
 * Page metadata from the CMS (`seo_pages`), falling back to the page's built-in title and description.
 * Used by each page's `generateMetadata`, so an edit in the CMS shows in the browser tab and in shares.
 */
export async function seoMetadata(pageKey: string, fallback: { title: string; description: string }): Promise<Metadata> {
  const seo = await getSeo(pageKey, fallback);
  return {
    title: seo.title,
    description: seo.description,
    openGraph: { title: seo.title, description: seo.description, ...(seo.image ? { images: [seo.image] } : {}) },
  };
}
