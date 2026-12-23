import { cacheLife } from "next/cache";
import { ADDRESS, DIRECTIONS_URL, NAV_LINKS, SOCIAL_LINKS, TREATMENT_LINKS, WHATSAPP_URL, directionsFor } from "@/lib/site";

/**
 * Data layer for the Savana CMS API (backendrbi/apps/savana-api, tables from the Notion page
 * "Savana Documentation"). Every public getter is cached for a minute, so editing content in the
 * CMS shows up on the site within about a minute. Site-wide data (menu, footer, contact) falls back
 * to lib/site.ts when the API is down; page content has no fallback and throws.
 */

export const API_URL = (process.env.SAVANA_API_URL ?? "http://localhost:3100").replace(/\/$/, "");

/**
 * Photo path from the CMS. Uploaded files (`/storage/...`) and bundled images (`/figma/...`) are both
 * used as-is: this site serves the second and rewrites the first to the API (see next.config.ts).
 */
export function assetUrl(path: string | null | undefined, fallback = ""): string {
  return path || fallback;
}

/**
 * CMS check mode (`SAVANA_CMS_CHECK=1`): every visible text that comes from the CMS gets a " ✓" at the end.
 * Text on the site without a ✓ is written in the code, so it cannot be edited from the CMS.
 * Only keys that hold display text are marked; links, slugs, file paths and dates are left alone.
 */
const CMS_CHECK = process.env.SAVANA_CMS_CHECK === "1";

const TEXT_KEYS = new Set([
  "title", "title_top", "title_highlight", "description", "badge_title", "badge_subtitle", "review_rank", "review_title",
  "review_subtitle", "marquee_text", "name", "label", "default_label", "quote", "stat_social_proof", "rating_score",
  "excerpt", "content", "author_name", "sub_title", "badge_text", "highlight_text", "highlight_label", "cta_label",
  "back_label", "address", "hours_label", "menu_title", "empty_note", "empty_link_label", "duration_price",
]);

/** Marks each line (each paragraph for article content) so a multi-line text shows the ✓ everywhere. */
const tick = (text: string, key: string) =>
  text
    .split(key === "content" ? /(\n\s*\n)/ : /(\n)/)
    .map((part) => (part.trim() && !part.trimEnd().endsWith("✓") ? `${part} ✓` : part))
    .join("");

function markCms<T>(data: T, key = ""): T {
  if (typeof data === "string") return (TEXT_KEYS.has(key) ? tick(data, key) : data) as T;
  if (Array.isArray(data)) return data.map((item) => markCms(item, key)) as T;
  if (data && typeof data === "object") {
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, markCms(v, k)])) as T;
  }
  return data;
}

const checked = <T>(data: T): T => (CMS_CHECK ? markCms(data) : data);

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`Savana API ${path} responded ${res.status}`);
  return checked((await res.json()) as T);
}

// ---- Raw API shapes (only the fields the site reads) ----

type Asset = { file_path: string; alt_text: string | null; tag?: string | null };
type ApiButton = { default_label: string; url: string; open_new_tab: boolean };
type ApiNavItem = { label: string; footer_label?: string | null; url: string; open_in_new_tab: boolean; children: ApiNavItem[] };

// ---- View models ----

export type Cta = { label: string; href: string; external: boolean };

/** `footerLabel`: the text the footer menu shows when it should differ from the navbar (design: "Sanctuary" in the header, "About" in the footer). */
export type NavLink = {
  label: string;
  footerLabel?: string;
  href: string;
  external: boolean;
  children: { label: string; footerLabel?: string; href: string; external: boolean }[];
};

export type SiteData = {
  /** Navbar logo from the CMS (or the bundled logo when none is set). */
  logo: string;
  /** Map picture in the footer. */
  mapImage: string;
  mapAlt: string;
  hoursLabel: string;
  menuLabel: string;
  whatsappUrl: string;
  ctaLabel: string;
  address: string;
  hours: string;
  directionsUrl: string;
  nav: NavLink[];
  footerLinks: { label: string; href: string }[];
  socials: { label: string; icon: string; href: string; w: number; h: number }[];
};

const cta = (b: ApiButton | null | undefined): Cta | null =>
  b ? { label: b.default_label, href: b.url, external: b.open_new_tab } : null;

// ---- Site-wide: menu, contact, socials ----

function formatTime(value: string, short: boolean): string {
  const [h, m] = value.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? "AM" : "PM";
  const minutes = m === 0 && short ? "" : `.${String(m).padStart(2, "0")}`;
  return `${short && m === 0 ? hour : String(hour).padStart(2, "0")}${minutes} ${suffix}`;
}

const FALLBACK_SITE: SiteData = {
  logo: "/figma/logo-savana-horizontal.png",
  mapImage: "/figma/map.png",
  mapAlt: "Map of Savana Spa & Salon",
  hoursLabel: "Open Daily",
  menuLabel: "Menu",
  whatsappUrl: WHATSAPP_URL,
  ctaLabel: "Book Your Session",
  address: ADDRESS,
  hours: "08.00 AM - 10 PM",
  directionsUrl: DIRECTIONS_URL,
  nav: [
    { label: NAV_LINKS[0].label, href: NAV_LINKS[0].href, external: false, children: [] },
    {
      label: "Treatments",
      href: "#treatments",
      external: false,
      children: TREATMENT_LINKS.map((l) => ({ ...l, external: false })),
    },
    ...NAV_LINKS.slice(1).map((l) => ({ label: l.label, href: l.href, external: false, children: [] })),
  ],
  footerLinks: [{ label: "Home", href: "/" }, ...TREATMENT_LINKS, { label: "Sanctuary", href: "/about" }, { label: "Blog", href: "/blog" }],
  socials: [...SOCIAL_LINKS].map((s) => ({ ...s })),
};

export async function getSite(): Promise<SiteData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  try {
    const [navbar, infos, socials] = await Promise.all([
      get<{ cta_button: ApiButton | null; logo_image: Asset | null; items: ApiNavItem[] } | null>("/navigation"),
      get<{ address: string; time_open: string; time_close: string; hours_label: string; menu_title: string; map_image: Asset | null }[]>("/savana-info"),
      get<{ social_media: string; url: string; asset_icon_asset: Asset | null }[]>("/social-links"),
    ]);

    const nav: NavLink[] = (navbar?.items ?? []).map((item) => ({
      label: item.label,
      footerLabel: item.footer_label || undefined,
      href: item.url,
      external: item.open_in_new_tab,
      children: item.children.map((c) => ({ label: c.label, footerLabel: c.footer_label || undefined, href: c.url, external: c.open_in_new_tab })),
    }));
    const info = infos[0];
    const sizes = new Map<string, { w: number; h: number }>(SOCIAL_LINKS.map((s) => [s.label, { w: s.w, h: s.h }]));
    const button = cta(navbar?.cta_button);

    return {
      logo: assetUrl(navbar?.logo_image?.file_path, FALLBACK_SITE.logo),
      mapImage: assetUrl(info?.map_image?.file_path, FALLBACK_SITE.mapImage),
      mapAlt: info?.map_image?.alt_text || FALLBACK_SITE.mapAlt,
      hoursLabel: info?.hours_label ?? FALLBACK_SITE.hoursLabel,
      menuLabel: info?.menu_title ?? FALLBACK_SITE.menuLabel,
      whatsappUrl: button?.href ?? FALLBACK_SITE.whatsappUrl,
      ctaLabel: button?.label ?? FALLBACK_SITE.ctaLabel,
      address: info?.address ?? FALLBACK_SITE.address,
      hours: info
        ? `${formatTime(info.time_open, false)} - ${formatTime(info.time_close, true)}${CMS_CHECK ? " ✓" : ""}`
        : FALLBACK_SITE.hours,
      directionsUrl: info ? directionsFor(`Savana Spa & Salon, ${info.address.replaceAll(" ✓", "")}`) : FALLBACK_SITE.directionsUrl,
      nav: nav.length > 0 ? nav : FALLBACK_SITE.nav,
      footerLinks:
        nav.length > 0
          ? nav.flatMap((n) => (n.children.length > 0 ? n.children : [n])).map((n) => ({ label: n.footerLabel ?? n.label, href: n.href }))
          : FALLBACK_SITE.footerLinks,
      socials:
        socials.length > 0
          ? socials.map((s) => ({
              label: s.social_media,
              icon: assetUrl(s.asset_icon_asset?.file_path, "/figma/icon-instagram.svg"),
              href: s.url,
              w: sizes.get(s.social_media)?.w ?? 28,
              h: sizes.get(s.social_media)?.h ?? 28,
            }))
          : FALLBACK_SITE.socials,
    };
  } catch {
    return FALLBACK_SITE;
  }
}

/**
 * Sections switched off in the CMS ("Hide section"), as `<page>:<section>` ids such as `home:offer`. The ids are the
 * ones in HIDEABLE_SECTIONS (lib/cms/pages.ts). If the API is down nothing is hidden.
 */
export async function getHiddenSections(): Promise<string[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  try {
    return await get<string[]>("/sections/hidden");
  } catch {
    return [];
  }
}

export type Rating = { proofNumber: string; proofText: string; label: string; stars: number };

/** "600+ Satisfied Customers" is one column in the CMS; the site shows the first word in bold. */
export async function getRating(): Promise<Rating> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const [row] = await get<{ stat_social_proof: string; rating_score: string; rating_stars: number }[]>("/about/rating");
  const [proofNumber = "", ...rest] = (row?.stat_social_proof ?? "").split(" ");
  return { proofNumber, proofText: rest.join(" "), label: row?.rating_score ?? "", stars: row?.rating_stars ?? 5 };
}

// ---- Home ----

export type HomeData = {
  hero: {
    titleTop: string;
    titleHighlight: string;
    description: string;
    image: string;
    primary: Cta | null;
    secondary: Cta | null;
    badgeTitle: string;
    badgeSubtitle: string;
    badgeImage: string;
    badgeAlt: string;
    /** Review line under the hero: "#1" / "Most Reviewed Spa & Salon" / "in Nusa Lembongan". */
    reviewRank: string;
    reviewTitle: string;
    reviewSubtitle: string;
  };
  marquee: string;
  treatments: {
    title: string;
    categories: { id: string; label: string; cards: { title: string; caption: string; image: string; href: string }[] }[];
  };
  offersTitle: string;
  offer: {
    highlight: string;
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    button: Cta | null;
    /** PDF of the promo, from the CMS (`file_promo`); empty when none is set. */
    pdf: string;
  } | null;
  cta: { title: string; primary: Cta | null; secondary: Cta | null };
  gallery: { src: string; alt: string; activeSrc?: string }[];
};

/** Gallery photos the design crops differently once they are the wide one (files `<name>-active.jpg` in public/figma). */
const GALLERY_ACTIVE_CROPS = new Set(["/figma/gallery-3.jpg", "/figma/gallery-10.jpg"]);

type ApiHome = {
  hero: {
    title_top: string;
    title_highlight: string;
    description: string;
    badge_title: string;
    badge_subtitle: string;
    badge_image: Asset | null;
    review_rank: string;
    review_title: string;
    review_subtitle: string;
    background_image: Asset;
    primary_button: ApiButton | null;
    secondary_button: ApiButton | null;
  } | null;
  services: {
    title: string | null;
    needs: {
      id: number;
      name: string;
      services: { name: string; target_url: string | null; treatment_count: number; asset_img_asset: Asset | null }[];
    }[];
  };
  promos: {
    title: string | null;
    marquee_text: string | null;
    items: {
      title: string;
      badge_text: string | null;
      sub_title: string | null;
      description: string | null;
      highlight_text: string | null;
      file_promo: string | null;
      asset_img_asset: Asset | null;
      primary_button: ApiButton | null;
    }[];
  };
  call_to_action: { title: string; primary_button: ApiButton | null; secondary_button: ApiButton | null } | null;
  gallery: { image: Asset }[];
};

function treatmentCaption(count: number): string {
  if (count > 1) return `Explore ${count} treatments`;
  return count === 1 ? "Explore treatment" : "Explore treatments";
}

export async function getHome(): Promise<HomeData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const home = await get<ApiHome>("/home");
  if (!home.hero) throw new Error("Savana API has no active home hero (seed the CMS)");
  const promo = home.promos.items[0];

  return {
    hero: {
      titleTop: home.hero.title_top,
      titleHighlight: home.hero.title_highlight,
      description: home.hero.description,
      image: assetUrl(home.hero.background_image.file_path),
      primary: cta(home.hero.primary_button),
      secondary: cta(home.hero.secondary_button),
      badgeTitle: home.hero.badge_title,
      badgeSubtitle: home.hero.badge_subtitle,
      badgeImage: assetUrl(home.hero.badge_image?.file_path, "/figma/promo-thumb.jpg"),
      badgeAlt: home.hero.badge_image?.alt_text ?? "",
      reviewRank: home.hero.review_rank,
      reviewTitle: home.hero.review_title,
      reviewSubtitle: home.hero.review_subtitle,
    },
    marquee: home.promos.marquee_text ?? "",
    treatments: {
      title: home.services.title ?? "",
      categories: home.services.needs
        .filter((need) => need.services.length > 0)
        .map((need) => ({
          id: String(need.id),
          label: need.name,
          cards: need.services.map((s) => ({
            title: s.name,
            caption: treatmentCaption(s.treatment_count),
            image: assetUrl(s.asset_img_asset?.file_path),
            href: s.target_url ?? "/",
          })),
        })),
    },
    offersTitle: home.promos.title ?? "",
    offer: promo
      ? {
          highlight: promo.highlight_text ?? "",
          badge: promo.badge_text ?? "",
          title: promo.title,
          subtitle: promo.sub_title ?? "",
          description: promo.description ?? "",
          image: assetUrl(promo.asset_img_asset?.file_path, "/figma/offer-bg.jpg"),
          button: cta(promo.primary_button),
          pdf: promo.file_promo ?? "",
        }
      : null,
    cta: {
      title: home.call_to_action?.title ?? "",
      primary: cta(home.call_to_action?.primary_button),
      secondary: cta(home.call_to_action?.secondary_button),
    },
    gallery: home.gallery.map((g) => ({
      src: assetUrl(g.image.file_path),
      alt: g.image.alt_text ?? "Savana",
      activeSrc: GALLERY_ACTIVE_CROPS.has(g.image.file_path) ? assetUrl(g.image.file_path.replace(/\.jpg$/, "-active.jpg")) : undefined,
    })),
  };
}

// ---- About ----

export type TreeHotspot = { id: number; label: string; description: string; left: number; top: number };

export type AboutData = {
  hero: { title: string; description: string; image: string; ctaLabel: string };
  philosophy: { title: string; paragraphs: string[] };
  highlights: { title: string; treeImage: string; items: { title: string; body: string; defaultOpen: boolean }[] };
  /** Photos of the strip beside the accordion. */
  strip: { src: string; alt: string; position: string }[];
  /** Tree illustration and its labelled tags (positions are percentages of the illustration). */
  tree: { image: string; hotspots: TreeHotspot[] };
  team: { title: string; description: string; members: { src: string; alt: string }[] };
  place: { title: string; items: { label: string; tagline: string; src: string }[] };
  gallery: { title: string; images: { src: string; alt: string; tag: string }[] };
};

type ApiAbout = {
  hero: { title: string; description: string; cta_label: string; asset: Asset | null } | null;
  philosophy: { title: string; quote: string } | null;
  highlights: {
    title: string;
    tree_image: Asset | null;
    items: { title: string; description: string; is_default_open: boolean }[];
  }[];
  strip_images: { object_position: string | null; image: Asset }[];
  tree_hotspots: { id: number; label: string; description: string | null; left_percent: number; top_percent: number }[];
  team: { title: string; description: string; members: { name: string | null; asset: Asset }[] } | null;
  place: { title: string; items: { title: string; sub_title: string | null; asset_img_asset: Asset | null }[] } | null;
  gallery: { title: string; images: Asset[] } | null;
};

export async function getAbout(): Promise<AboutData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const about = await get<ApiAbout>("/about");
  const highlight = about.highlights[0];

  return {
    hero: {
      title: about.hero?.title ?? "",
      description: about.hero?.description ?? "",
      image: assetUrl(about.hero?.asset?.file_path, "/figma/offer-bg.jpg"),
      ctaLabel: about.hero?.cta_label ?? "Book via WhatsApp",
    },
    philosophy: {
      title: about.philosophy?.title ?? "",
      paragraphs: (about.philosophy?.quote ?? "").split("\n").filter(Boolean),
    },
    highlights: {
      title: highlight?.title ?? "",
      treeImage: assetUrl(highlight?.tree_image?.file_path, "/figma/v2/about-tree.png"),
      items: (highlight?.items ?? []).map((i) => ({ title: i.title, body: i.description, defaultOpen: i.is_default_open })),
    },
    strip: about.strip_images.map((s) => ({
      src: assetUrl(s.image.file_path),
      alt: s.image.alt_text ?? "Savana",
      position: s.object_position ?? "50% 50%",
    })),
    tree: {
      image: assetUrl(highlight?.tree_image?.file_path, "/figma/v2/about-tree.png"),
      hotspots: about.tree_hotspots.map((h) => ({
        id: h.id,
        label: h.label,
        description: h.description ?? "",
        left: h.left_percent,
        top: h.top_percent,
      })),
    },
    team: {
      title: about.team?.title ?? "",
      description: about.team?.description ?? "",
      members: (about.team?.members ?? []).map((m, i) => ({
        src: assetUrl(m.asset.file_path),
        alt: m.name || m.asset.alt_text || `Savana team member ${i + 1}`,
      })),
    },
    place: {
      title: about.place?.title ?? "",
      items: (about.place?.items ?? []).map((i) => ({
        label: i.title,
        tagline: i.sub_title ?? "",
        src: assetUrl(i.asset_img_asset?.file_path),
      })),
    },
    gallery: {
      title: about.gallery?.title ?? "",
      images: (about.gallery?.images ?? []).map((a) => ({
        src: assetUrl(a.file_path),
        alt: a.alt_text ?? "Savana gallery",
        tag: a.tag ?? "",
      })),
    },
  };
}

// ---- Blog ----

export type BlogPost = { slug: string; title: string; excerpt: string; date: string; image: string; author: string; readingMinutes: number | null; category: string };

/** One story block of an article written in the CMS story builder (rich text is cleaned by the API on save). */
export type ArticleBlockView =
  | { type: "rich_text"; html: string }
  | { type: "lead" | "heading"; text: string }
  | { type: "quote"; text: string; source: string }
  | { type: "list"; items: string[] }
  | { type: "image"; src: string; alt: string; caption: string; width: "narrow" | "normal" | "wide" }
  | { type: "dish"; src: string; alt: string; title: string; description: string; pairing: string }
  | { type: "recommendations"; items: { label: string; value: string }[] };

export type BlogArticle = BlogPost & {
  content: string;
  blocks: ArticleBlockView[];
  categories: string[];
  tags: string[];
  imageAlt: string;
  /** Page metadata from the article's SEO & social tab; empty values fall back to the title, excerpt and cover. */
  seo: { title: string; description: string; canonical: string; index: boolean; follow: boolean; ogTitle: string; ogDescription: string; ogImage: string };
};

export type BlogData = {
  hero: { title: string; description: string; backLabel: string };
  latest: { title: string; description: string; post: BlogPost | null };
  more: { title: string; posts: BlogPost[] };
};

type ApiBlock =
  | { type: "rich_text"; html: string }
  | { type: "lead" | "heading"; text: string }
  | { type: "quote"; text: string; source: string }
  | { type: "list"; items: string[] }
  | { type: "image"; alt: string; caption: string; width: "narrow" | "normal" | "wide"; image: Asset | null }
  | { type: "dish"; alt: string; title: string; description: string; pairing: string; image: Asset | null }
  | { type: "recommendations"; items: { label: string; value: string }[] };

type ApiArticle = {
  slug: string;
  title: string;
  excerpt: string;
  content: string | null;
  author_name: string | null;
  reading_time_min: number | null;
  published_at: string | null;
  thumbnail_image: Asset | null;
  thumbnail_alt?: string | null;
  blocks?: ApiBlock[] | null;
  categories?: string[] | null;
  tags?: string[] | null;
  meta_title?: string | null;
  meta_description?: string | null;
  canonical_url?: string | null;
  social_title?: string | null;
  social_description?: string | null;
  social_image?: Asset | null;
  robots_index?: boolean;
  robots_follow?: boolean;
};

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "";

const toPost = (a: ApiArticle): BlogPost => ({
  slug: a.slug,
  title: a.title,
  excerpt: a.excerpt,
  date: formatDate(a.published_at),
  image: assetUrl(a.thumbnail_image?.file_path, "/figma/v2/blog-featured.jpg"),
  author: a.author_name ?? "",
  readingMinutes: a.reading_time_min,
  category: a.categories?.[0] ?? "",
});

/** Story blocks as the page draws them: image blocks carry their file path and alt text. */
function toBlocks(blocks: ApiBlock[] | null | undefined): ArticleBlockView[] {
  return (blocks ?? []).map((b): ArticleBlockView => {
    if (b.type === "image") return { type: "image", src: assetUrl(b.image?.file_path), alt: b.alt || b.image?.alt_text || "", caption: b.caption, width: b.width };
    if (b.type === "dish") return { type: "dish", src: assetUrl(b.image?.file_path), alt: b.alt || b.image?.alt_text || b.title, title: b.title, description: b.description, pairing: b.pairing };
    return b;
  });
}

/** One published article by its slug. Drafts and articles dated in the future are not found (404). */
export async function getArticle(slug: string): Promise<BlogArticle | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const res = await fetch(`${API_URL}/blog/articles/slug/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Savana API article ${slug} responded ${res.status}`);
  const article = checked((await res.json()) as ApiArticle);
  const post = toPost(article);
  const cover = article.thumbnail_image;
  return {
    ...post,
    content: article.content ?? "",
    blocks: toBlocks(article.blocks),
    categories: article.categories ?? [],
    tags: article.tags ?? [],
    imageAlt: article.thumbnail_alt || cover?.alt_text || "",
    seo: {
      title: article.meta_title || "",
      description: article.meta_description || article.excerpt || "",
      canonical: article.canonical_url || "",
      index: article.robots_index !== false,
      follow: article.robots_follow !== false,
      ogTitle: article.social_title || "",
      ogDescription: article.social_description || "",
      // The social image, else the cover, so a share always has a picture.
      ogImage: assetUrl(article.social_image?.file_path || cover?.file_path),
    },
  };
}

export async function getBlog(): Promise<BlogData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const blog = await get<{
    hero: { title: string; description: string; back_label: string } | null;
    latest_article: { section: { title: string; description: string } | null; article: ApiArticle | null };
    articles: { section: { title: string } | null; items: ApiArticle[] };
  }>("/blog");

  return {
    hero: { title: blog.hero?.title ?? "", description: blog.hero?.description ?? "", backLabel: blog.hero?.back_label ?? "← Back to the blog" },
    latest: {
      title: blog.latest_article.section?.title ?? "",
      description: blog.latest_article.section?.description ?? "",
      post: blog.latest_article.article ? toPost(blog.latest_article.article) : null,
    },
    more: { title: blog.articles.section?.title ?? "", posts: blog.articles.items.map(toPost) },
  };
}

// ---- SEO: page title, description and share image from the CMS ----

export type SeoData = { title: string; description: string; image: string };

/** Metadata the CMS holds for one page. Without a CMS row, or when the API is down, the page's own text is used. */
export async function getSeo(pageKey: string, fallback: { title: string; description: string }): Promise<SeoData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  try {
    const res = await fetch(`${API_URL}/seo/${pageKey}`);
    if (res.status === 404) return { ...fallback, image: "" };
    if (!res.ok) throw new Error(`Savana API /seo/${pageKey} responded ${res.status}`);
    const row = checked((await res.json()) as { title: string; description: string; share_image: Asset | null });
    return {
      title: row.title || fallback.title,
      description: row.description || fallback.description,
      image: assetUrl(row.share_image?.file_path),
    };
  } catch {
    return { ...fallback, image: "" };
  }
}

// ---- Service pages (Salon & Beauty, Spa Treatments, Kids Treatments) ----

export type ServicePageData = {
  title: string;
  heroImage: string;
  highlightLabel: string;
  /** Heading of the price menu ("Our Menus" by default), from the CMS "Menu heading". */
  menuTitle: string;
  menuEmptyNote: string;
  menuEmptyLink: string;
  highlights: { label: string; icon: { src: string; w: number; h: number } }[];
  menu: { title: string; items: { name: string; prices: { duration: string; price: string }[] }[] }[];
};

type ApiServicePage = {
  hero: { title: string; highlight_label: string | null; background_image_asset: Asset | null };
  highlights: { name: string; icon: Asset | null }[];
  treatment_menu: {
    title: string | null;
    empty_note: string;
    empty_link_label: string;
    categories: {
      name: string;
      treatments: { name: string; variants: { label: string | null; duration_label: string | null; duration_price: string }[] }[];
    }[];
  };
};

// The icon SVGs are not square; their root sizes come from the Figma export.
const ICON_SIZES: Record<string, { w: number; h: number }> = {
  "icon-fingernail.svg": { w: 28.6667, h: 28.6667 },
  "icon-facial.svg": { w: 27.5, h: 27.5 },
};

export async function getServicePage(slug: string): Promise<ServicePageData> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 });

  const page = await get<ApiServicePage>(`/salon/pages/${slug}`);

  return {
    title: page.hero.title,
    heroImage: assetUrl(page.hero.background_image_asset?.file_path),
    highlightLabel: page.hero.highlight_label ?? "",
    menuTitle: page.treatment_menu.title ?? "",
    menuEmptyNote: page.treatment_menu.empty_note,
    menuEmptyLink: page.treatment_menu.empty_link_label,
    // Only services with an icon are shown as highlights, as in the design.
    highlights: page.highlights
      .filter((h) => h.icon)
      .map((h) => {
        const src = assetUrl(h.icon?.file_path);
        const size = ICON_SIZES[src.split("/").pop() ?? ""] ?? { w: 32, h: 32 };
        return { label: h.name, icon: { src, ...size } };
      }),
    menu: page.treatment_menu.categories.map((c) => ({
      title: c.name,
      items: c.treatments.map((t) => ({
        name: t.name,
        prices: t.variants.map((v) => ({
          duration: durationText(v.duration_label) || (v.label ?? ""),
          price: v.duration_price,
        })),
      })),
    })),
  };
}

/** A duration typed as plain minutes ("30") shows as "30 Min"; any other text ("30 Min", "1 hour") is shown as typed. */
function durationText(value: string | null): string {
  const text = value?.trim() ?? "";
  return /^\d+$/.test(text) ? `${text} Min` : text;
}
