/**
 * The article editor's data: what a form holds, how it maps to the API's article, the story blocks, and the SEO
 * checklist. Same blocks, limits and checks as the Bakul CMS article editor. Browser-only (it uses DOMParser).
 */

export type Row = Record<string, unknown> & { id: number };

export type BlockType = "rich_text" | "lead" | "heading" | "quote" | "list" | "image" | "dish" | "recommendations";

export const BLOCK_LABELS: Record<BlockType, string> = {
  rich_text: "Rich text",
  lead: "Lead paragraph",
  heading: "Section heading",
  quote: "Quote",
  list: "List",
  image: "Image",
  dish: "Feature (photo + text)",
  recommendations: "Recommendations",
};

export const BLOCK_HELP: { type: BlockType; text: string }[] = [
  { type: "rich_text", text: "Main article copy with paragraphs, links, lists, and simple formatting." },
  { type: "lead", text: "A short opening statement that sets the tone before the main story." },
  { type: "heading", text: "Separates topics and makes longer articles easier to scan." },
  { type: "quote", text: "Highlights a therapist, guest, or source without interrupting the narrative." },
  { type: "list", text: "Best for steps, practical tips, or concise takeaways." },
  { type: "image", text: "Editorial photography with alt text, caption, and width." },
  { type: "dish", text: "A focused feature combining a photo, a description, and a note." },
  { type: "recommendations", text: "Pairs short labels and values for choices or quick references." },
];

type Pair = { label: string; value: string };

/** A block as the editor holds it: `key` only identifies it on screen and is not sent to the API. */
export type EBlock = { key: string } & (
  | { type: "rich_text"; html: string }
  | { type: "lead" | "heading"; text: string }
  | { type: "quote"; text: string; source: string }
  | { type: "list"; items: string[] }
  | { type: "image"; image_id: number | null; alt: string; caption: string; width: "narrow" | "normal" | "wide" }
  | { type: "dish"; image_id: number | null; alt: string; title: string; description: string; pairing: string }
  | { type: "recommendations"; items: Pair[] }
);

let counter = 0;
const uid = () => `b${++counter}`;

export function blankBlock(type: BlockType): EBlock {
  const key = uid();
  switch (type) {
    case "rich_text":
      return { key, type, html: "<p><br></p>" };
    case "lead":
    case "heading":
      return { key, type, text: "" };
    case "quote":
      return { key, type, text: "", source: "" };
    case "list":
      return { key, type, items: [] };
    case "image":
      return { key, type, image_id: null, alt: "", caption: "", width: "normal" };
    case "dish":
      return { key, type, image_id: null, alt: "", title: "", description: "", pairing: "" };
    case "recommendations":
      return { key, type, items: [{ label: "", value: "" }] };
  }
}

export type ArticleForm = {
  title: string;
  slug: string;
  excerpt: string;
  thumbnail_image_id: string;
  thumbnail_alt: string;
  status: "draft" | "published" | "archived";
  published_at: string;
  author_name: string;
  reading_time_min: string;
  featured: boolean;
  blocks: EBlock[];
  categories: string[];
  tags: string[];
  meta_title: string;
  meta_description: string;
  focus_keyword: string;
  canonical_url: string;
  social_title: string;
  social_description: string;
  social_image_id: string;
  robots_index: boolean;
  robots_follow: boolean;
};

const text = (v: unknown) => (typeof v === "string" ? v : "");
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const today = () => new Date().toISOString().slice(0, 10);

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Stored blocks, or for an article written before the story builder, its plain text as rich text. */
function blocksFromRow(row: Row): EBlock[] {
  if (Array.isArray(row.blocks) && row.blocks.length > 0) {
    return (row.blocks as Record<string, unknown>[]).map((b) => ({ ...blankBlock(b.type as BlockType), ...b, key: uid() }) as EBlock);
  }
  const html = text(row.content)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
  return html ? [{ key: uid(), type: "rich_text", html }] : [];
}

export function formFromRow(row?: Row): ArticleForm {
  if (!row) {
    return {
      title: "", slug: "", excerpt: "", thumbnail_image_id: "", thumbnail_alt: "", status: "draft", published_at: today(), author_name: "",
      reading_time_min: "", featured: false, blocks: [], categories: [], tags: [], meta_title: "", meta_description: "", focus_keyword: "",
      canonical_url: "", social_title: "", social_description: "", social_image_id: "", robots_index: true, robots_follow: true,
    };
  }
  const status = row.status === "published" || row.status === "archived" ? row.status : "draft";
  return {
    title: text(row.title),
    slug: text(row.slug),
    excerpt: text(row.excerpt),
    thumbnail_image_id: row.thumbnail_image_id ? String(row.thumbnail_image_id) : "",
    thumbnail_alt: text(row.thumbnail_alt),
    status,
    published_at: typeof row.published_at === "string" ? row.published_at.slice(0, 10) : today(),
    author_name: text(row.author_name),
    reading_time_min: row.reading_time_min ? String(row.reading_time_min) : "",
    featured: Boolean(row.featured),
    blocks: blocksFromRow(row),
    categories: strings(row.categories),
    tags: strings(row.tags),
    meta_title: text(row.meta_title),
    meta_description: text(row.meta_description),
    focus_keyword: text(row.focus_keyword),
    canonical_url: text(row.canonical_url),
    social_title: text(row.social_title),
    social_description: text(row.social_description),
    social_image_id: row.social_image_id ? String(row.social_image_id) : "",
    robots_index: row.robots_index !== false,
    robots_follow: row.robots_follow !== false,
  };
}

/** The JSON the API's CreateArticleDto expects. Empty optional fields are sent as null so they can be cleared. */
export function payloadFromForm(f: ArticleForm): Record<string, unknown> {
  const orNull = (s: string) => (s.trim() === "" ? null : s.trim());
  const idOrNull = (s: string) => (s === "" ? null : Number(s));
  return {
    title: f.title.trim(),
    slug: f.slug.trim() === "" ? null : f.slug.trim(),
    excerpt: f.excerpt.trim(),
    thumbnail_image_id: idOrNull(f.thumbnail_image_id),
    thumbnail_alt: orNull(f.thumbnail_alt),
    status: f.status,
    published_at: f.published_at ? new Date(`${f.published_at}T00:00:00Z`).toISOString() : null,
    author_name: orNull(f.author_name),
    // Empty = the API works it out from the story.
    reading_time_min: f.reading_time_min.trim() === "" ? null : Number(f.reading_time_min),
    featured: f.featured,
    blocks: f.blocks.map((b) => {
      const { key, ...block } = b;
      void key;
      return block;
    }),
    categories: f.categories,
    tags: f.tags,
    meta_title: orNull(f.meta_title),
    meta_description: orNull(f.meta_description),
    focus_keyword: orNull(f.focus_keyword),
    canonical_url: orNull(f.canonical_url),
    social_title: orNull(f.social_title),
    social_description: orNull(f.social_description),
    social_image_id: idOrNull(f.social_image_id),
    robots_index: f.robots_index,
    robots_follow: f.robots_follow,
  };
}

// ---- SEO helpers ----

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Counter colour for a length: nothing yet, too short, good, or too long (`[min, good, max]`). */
export const level = (n: number, [min, good, max]: [number, number, number]) =>
  n === 0 ? "" : n < min ? "warn" : n <= good ? "ok" : n <= max ? "warn" : "bad";

const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const plain = (html: string) => (parse(html).body.textContent ?? "").replace(/\s+/g, " ").trim();

/** All the readable text of the story, for length and keyword checks. */
export function storyText(blocks: EBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "rich_text":
          return plain(b.html);
        case "list":
          return b.items.join(" ");
        case "lead":
        case "heading":
        case "quote":
          return b.text;
        case "dish":
          return `${b.title} ${b.description}`;
        default:
          return "";
      }
    })
    .join(" ")
    .trim();
}

const headingsOf = (blocks: EBlock[]) =>
  blocks
    .flatMap((b) => (b.type === "heading" ? [b.text] : b.type === "rich_text" ? [...parse(b.html).querySelectorAll("h3,h4")].map((h) => h.textContent ?? "") : []))
    .join(" ");

const linksOf = (blocks: EBlock[]) =>
  blocks.flatMap((b) => (b.type === "rich_text" ? [...parse(b.html).querySelectorAll("a[href]")].map((a) => a.getAttribute("href") ?? "") : []));

export type Check = { s: "ok" | "warn" | "bad"; label: string; hint: string; weight: number };

/** The SEO checklist of the Bakul editor, with Savana's wording. A guide for the editor, not a rule. */
export function seoChecks(f: ArticleForm): Check[] {
  const title = f.title.trim();
  const slug = f.slug.trim() || slugify(title);
  const seoTitle = f.meta_title.trim() || title;
  const desc = f.meta_description.trim() || f.excerpt.trim();
  const kw = f.focus_keyword.trim().toLowerCase();
  const kwSlug = slugify(kw);
  const body = storyText(f.blocks);
  const words = body ? body.split(/\s+/).length : 0;
  const firstWords = body.split(/\s+/).slice(0, 100).join(" ").toLowerCase();
  const links = linksOf(f.blocks);
  const internal = links.filter((h) => h.startsWith("/")).length;
  const noAlt = f.blocks.filter((b) => (b.type === "image" || b.type === "dish") && b.image_id && !b.alt.trim()).length;
  const headings = headingsOf(f.blocks);
  const has = (s: string) => kw !== "" && s.toLowerCase().includes(kw);

  const out: Check[] = [];
  const add = (s: Check["s"], label: string, hint = "", weight = 1) => out.push({ s, label, hint, weight });
  const tl = seoTitle.length;
  const dl = desc.length;

  add(!tl ? "bad" : tl < 30 ? "warn" : tl <= 60 ? "ok" : "warn", `SEO title length: ${tl} characters`, tl > 60 ? "Google usually cuts titles after ~60 characters." : tl < 30 ? "A little short; add a descriptive detail." : "", 2);
  add(!dl ? "bad" : dl < 120 ? "warn" : dl <= 160 ? "ok" : "warn", `Meta description length: ${dl} characters`, !dl ? "Add an SEO description or an excerpt." : dl > 160 ? "Likely to be cut off in search results." : dl < 120 ? "Aim for 120–160 characters." : "", 2);
  add(f.excerpt.trim() || f.meta_description.trim() ? "ok" : "bad", "Summary written (excerpt or description)");
  add(f.thumbnail_image_id ? "ok" : "warn", "Cover image set", "Articles with a cover look better in search and social shares.");
  add(f.thumbnail_image_id ? (f.thumbnail_alt.trim() ? "ok" : "warn") : "warn", "Cover alt text", f.thumbnail_image_id ? "Describe the cover for accessibility and image search." : "Add a cover image first.");
  add(words >= 300 ? "ok" : words >= 150 ? "warn" : "bad", `Article length: ${words} words`, words < 300 ? "Longer, helpful articles (300+ words) tend to rank better." : "", 2);
  add(headings.trim() ? "ok" : words > 250 ? "warn" : "ok", "Section headings used", "Break longer articles up with a Section heading block.");
  add(noAlt ? "warn" : "ok", noAlt ? `${noAlt} story image(s) without alt text` : "Story images have alt text");
  add(links.length ? (internal ? "ok" : "warn") : "warn", links.length ? (internal ? "Links to other pages of the site" : "Only external links found") : "No links in the article", "Link to a treatment page, the booking button or a related article.");
  add(f.categories.length || f.tags.length ? "ok" : "warn", "Category or tag chosen");
  if (kw) {
    add(has(seoTitle) ? "ok" : "bad", "Focus keyword in the SEO title", "", 3);
    add(has(desc) ? "ok" : "warn", "Focus keyword in the meta description", "", 2);
    add(kwSlug && slug.includes(kwSlug) ? "ok" : "warn", "Focus keyword in the URL", f.status === "published" ? "The URL is locked after publication." : "Edit the slug on the Details tab.", 2);
    add(firstWords.includes(kw) ? "ok" : "warn", "Focus keyword in the first 100 words", "", 2);
    add(has(headings) ? "ok" : "warn", "Focus keyword in a heading");
    const hits = words ? body.toLowerCase().split(kw).length - 1 : 0;
    add(hits ? "ok" : "warn", `Focus keyword used ${hits}×`, hits === 0 ? "Mention it naturally in the story." : "");
  } else {
    add("warn", "Set a focus keyword to unlock keyword checks", "", 2);
  }
  add(f.robots_index ? "ok" : "warn", f.robots_index ? "Open to search engines" : "Hidden from search engines (noindex)");
  return out;
}

export function seoScore(checks: Check[]): number {
  const total = checks.reduce((a, c) => a + c.weight, 0);
  const got = checks.reduce((a, c) => a + c.weight * (c.s === "ok" ? 1 : c.s === "warn" ? 0.5 : 0), 0);
  return total ? Math.round((got / total) * 100) : 0;
}
