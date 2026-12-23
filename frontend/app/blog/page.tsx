import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/sections/Navbar";
import { PageShell } from "@/components/sections/PageShell";
import { Icon } from "@/components/ui/Icon";
import { BlogGrid } from "@/components/sections/BlogGrid";
import { getBlog, getHiddenSections } from "@/lib/api";
import { seoMetadata } from "@/lib/seo";

// The page's CMS content is cached for only seconds (see `cacheLife` in lib/api.ts) so edits show up quickly, which keeps it out of
// the static shell. Say so explicitly instead of letting `next dev` flag the route as a "Blocking Route".
export const instant = false;

// Title and description come from the CMS (SEO & share previews); these are the fallback.
export function generateMetadata(): Promise<Metadata> {
  return seoMetadata("blog", {
    title: "Blog & Updates | Savana Spa & Salon",
    description: "Stories, tips, and inspiration for your wellness, beauty, and relaxation journey in Nusa Lembongan.",
  });
}

export default async function BlogPage() {
  const [{ hero, latest, more }, hidden] = await Promise.all([getBlog(), getHiddenSections()]);
  // The featured story can be switched off in the CMS ("Hide section"); the newest article then joins the grid.
  const featuredHidden = hidden.includes("blog:latest");
  const featured = featuredHidden ? null : latest.post;
  const gridPosts = featuredHidden && latest.post ? [latest.post, ...more.posts] : more.posts;

  return (
    <PageShell active="/blog">
      {/* Pale header that only carries the floating nav */}
      <div className="relative h-[100px] w-full shrink-0 bg-surface-variant md:h-[184px]">
        <Navbar active="/blog" />
      </div>

      <section className="flex w-full flex-col items-center justify-center overflow-hidden bg-surface-variant px-page py-10 md:py-14">
        <div className="flex w-full max-w-[930px] flex-col items-center gap-4 rounded-card-sm bg-surface-high px-2 py-4">
          <h1 className="w-full bg-linear-to-r from-primary to-on-primary-container bg-clip-text text-center font-display text-headline-lg text-transparent">
            {hero.title}
          </h1>
          <p className="text-center font-sans text-base leading-6 text-on-surface">{hero.description}</p>
        </div>
      </section>

      {featured && (
        <section className="flex w-full flex-col items-start justify-center gap-4 overflow-hidden bg-surface-variant px-page pb-10 md:pb-14">
          <h2 className="w-full max-w-[726px] font-display text-headline-md text-on-surface">{latest.title}</h2>
          <p className="font-sans text-base leading-6 text-on-surface">{latest.description}</p>
          <article className="flex w-full flex-col items-start xl:max-w-[1018px] xl:flex-row xl:rounded-r-card-md">
            <div className="relative h-[240px] w-full shrink-0 overflow-hidden rounded-t-card-md md:h-[320px] xl:h-[380px] xl:w-[547px] xl:rounded-card-md">
              <Image
                src={featured.image}
                alt=""
                fill
                sizes="(min-width: 1280px) 547px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex w-full shrink-0 flex-col items-start justify-between gap-6 self-stretch rounded-b-card-md border border-t-0 border-outline p-4 xl:w-auto xl:min-w-0 xl:flex-1 xl:rounded-b-none xl:rounded-r-card-md xl:border-t xl:border-l-0 xl:py-4 xl:pr-4 xl:pl-7">
              <div className="flex w-full flex-col items-start gap-4 text-on-surface">
                <h3 className="w-full font-display text-[22px] leading-[30px] md:text-[25px] md:leading-[33px]">
                  <Link href={`/blog/${featured.slug}`} className="hover:underline underline-offset-4">
                    {featured.title}
                  </Link>
                </h3>
                <p className="w-full font-sans text-base leading-6">{featured.excerpt}</p>
              </div>
              <div className="flex w-full items-start gap-2">
                <Icon src="/figma/shared/calendar.svg" width={19.5} height={21.18} box={24} />
                <p className="font-sans text-base leading-6 whitespace-nowrap text-on-surface-variant">
                  {featured.date}
                </p>
              </div>
            </div>
          </article>
        </section>
      )}

      <section className="flex w-full flex-col items-center justify-center gap-5 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
        <h2 className="w-full max-w-[726px] text-center font-display text-headline-md text-on-surface">{more.title}</h2>
        <BlogGrid posts={gridPosts} />
      </section>
    </PageShell>
  );
}
