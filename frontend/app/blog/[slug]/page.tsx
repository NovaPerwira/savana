import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBlocks } from "@/components/sections/ArticleBlocks";
import { Navbar } from "@/components/sections/Navbar";
import { PageShell } from "@/components/sections/PageShell";
import { ViewCounter } from "@/components/sections/ViewCounter";
import { getArticle, getBlog } from "@/lib/api";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found | Savana Spa & Salon" };

  // The article's SEO & social tab wins; empty values fall back to the title, excerpt and cover.
  const { seo } = article;
  const title = seo.title || `${article.title} | Savana Spa & Salon`;
  const ogTitle = seo.ogTitle || title;
  const ogDescription = seo.ogDescription || seo.description;
  return {
    title,
    description: seo.description,
    ...(seo.canonical ? { alternates: { canonical: seo.canonical } } : {}),
    robots: { index: seo.index, follow: seo.follow, ...(seo.index ? { googleBot: { "max-image-preview": "large" as const } } : {}) },
    openGraph: { type: "article", title: ogTitle, description: ogDescription, ...(seo.ogImage ? { images: [seo.ogImage] } : {}) },
    twitter: { card: seo.ogImage ? "summary_large_image" : "summary", title: ogTitle, description: ogDescription, ...(seo.ogImage ? { images: [seo.ogImage] } : {}) },
  };
}

/** One published article: written in the CMS (Blog → Articles). Drafts and future dates are not found. */
// A missing article must answer 404 itself, not 200 with a "not found" page, so this route blocks on the server.
export const instant = false;

export default async function ArticlePage({ params }: Params) {
  const { hero: blogHero } = await getBlog();
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const details = [article.date, article.author, article.readingMinutes ? `${article.readingMinutes} min read` : ""].filter(Boolean);
  // Articles written before the story builder have no blocks: their plain text is shown as paragraphs.
  const paragraphs = article.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <PageShell active="/blog">
      {/* Pale header that only carries the floating nav */}
      <div className="relative h-[100px] w-full shrink-0 bg-surface-variant md:h-[184px]">
        <Navbar active="/blog" />
      </div>

      <article className="flex w-full flex-col items-center gap-6 bg-surface-variant px-page py-10 md:py-14">
        <ViewCounter slug={article.slug} />
        <div className="flex w-full max-w-[726px] flex-col gap-3">
          <Link href="/blog" className="text-sm underline underline-offset-4 text-on-surface-variant">
            {blogHero.backLabel}
          </Link>
          {article.categories.length > 0 && (
            <p className="font-sans text-sm font-medium uppercase tracking-wide text-primary">{article.categories.join(" · ")}</p>
          )}
          <h1 className="font-display text-headline-md text-on-surface">{article.title}</h1>
          <p className="font-sans text-sm leading-5 text-on-surface-variant">{details.join(" · ")}</p>
        </div>

        {article.image && (
          <div className="relative h-[260px] w-full max-w-[726px] overflow-hidden rounded-card-md md:h-[420px]">
            <Image src={article.image} alt={article.imageAlt} fill sizes="(min-width: 768px) 726px, 100vw" className="object-cover" />
          </div>
        )}

        <div className="flex w-full max-w-[726px] flex-col gap-4 font-sans text-base leading-7 text-on-surface">
          {article.excerpt && <p className="font-medium">{article.excerpt}</p>}
          {article.blocks.length > 0 ? (
            <ArticleBlocks blocks={article.blocks} />
          ) : (
            paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)
          )}
        </div>

        {article.tags.length > 0 && (
          <ul className="flex w-full max-w-[726px] flex-wrap gap-2" aria-label="Tags">
            {article.tags.map((tag) => (
              <li key={tag} className="rounded-chip bg-surface-high px-3 py-1 font-sans text-sm text-on-surface-variant">
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </article>
    </PageShell>
  );
}
