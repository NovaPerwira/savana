/**
 * Everything the article editor sends that is not a plain field: the story blocks, categories and tags.
 * Input is never trusted: unknown block types are dropped, text is capped, rich text is reduced to a handful of tags,
 * and images are media_assets ids (the API turns them into file paths when it reads the article).
 * Same rules as the Bakul CMS (app/Services/PostEditor.php).
 */

export const BLOCK_TYPES = ['rich_text', 'lead', 'heading', 'quote', 'list', 'image', 'dish', 'recommendations'] as const;

export type ArticleBlock =
  | { type: 'rich_text'; html: string }
  | { type: 'lead' | 'heading'; text: string }
  | { type: 'quote'; text: string; source: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; image_id: number; alt: string; caption: string; width: 'narrow' | 'normal' | 'wide' }
  | { type: 'dish'; image_id: number | null; alt: string; title: string; description: string; pairing: string }
  | { type: 'recommendations'; items: { label: string; value: string }[] };

const MAX_BLOCKS = 100;
const ALLOWED_TAGS = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'a', 'ul', 'ol', 'li', 'h3', 'h4']);
const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

const str = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const imageId = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 ? (value as number) : null);

/** Trimmed, de-duplicated, length-capped strings (categories, tags, list items). */
export function cleanStrings(values: unknown, limit: number, max: number): string[] {
  if (!Array.isArray(values)) return [];
  const clean: string[] = [];
  for (const value of values) {
    const text = typeof value === 'string' ? value.trim().slice(0, max) : '';
    if (text !== '' && !clean.includes(text)) clean.push(text);
  }
  return clean.slice(0, limit);
}

const escapeText = (text: string) => text.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeAttr = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * Keeps paragraphs, line breaks, bold/italic, lists, small headings and http(s)/mailto/relative links.
 * Every other tag is dropped (its text stays) and every other attribute is removed. Returns '' for an empty text.
 */
export function cleanHtml(input: string): string {
  const html = input.slice(0, 60000);
  if (html.replace(/<[^>]*>/g, '').trim() === '') return '';

  let out = '';
  let last = 0;
  for (const match of html.matchAll(/<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g)) {
    out += escapeText(html.slice(last, match.index));
    last = match.index + match[0].length;

    const tag = match[1]?.toLowerCase();
    if (!tag || !ALLOWED_TAGS.has(tag)) continue;
    if (match[0].startsWith('</')) {
      if (tag !== 'br') out += `</${tag}>`;
    } else if (tag === 'br') {
      out += '<br>';
    } else if (tag === 'a') {
      const href = /href\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(match[2]);
      const url = (href?.[1] ?? href?.[2] ?? '').trim();
      out += SAFE_HREF.test(url) ? `<a href="${escapeAttr(url)}" rel="noopener noreferrer">` : '<a>';
    } else {
      out += `<${tag}>`;
    }
  }
  out += escapeText(html.slice(last));
  return out.replace(/<[^>]*>/g, '').trim() === '' ? '' : out;
}

function cleanBlock(block: Record<string, unknown>): ArticleBlock | null {
  switch (block.type) {
    case 'rich_text': {
      const html = cleanHtml(typeof block.html === 'string' ? block.html : '');
      return html === '' ? null : { type: 'rich_text', html };
    }
    case 'lead':
    case 'heading': {
      const text = str(block.text, 1000);
      return text === '' ? null : { type: block.type, text };
    }
    case 'quote': {
      const text = str(block.text, 1000);
      return text === '' ? null : { type: 'quote', text, source: str(block.source, 200) };
    }
    case 'list': {
      const items = cleanStrings(block.items, 50, 500);
      return items.length === 0 ? null : { type: 'list', items };
    }
    case 'image': {
      const id = imageId(block.image_id);
      if (id === null) return null;
      const width = block.width === 'narrow' || block.width === 'wide' ? block.width : 'normal';
      return { type: 'image', image_id: id, alt: str(block.alt, 255), caption: str(block.caption, 300), width };
    }
    case 'dish': {
      const title = str(block.title, 200);
      if (title === '') return null;
      return {
        type: 'dish',
        image_id: imageId(block.image_id),
        alt: str(block.alt, 255),
        title,
        description: str(block.description, 1000),
        pairing: str(block.pairing, 200),
      };
    }
    case 'recommendations': {
      const items = (Array.isArray(block.items) ? block.items.slice(0, 20) : [])
        .map((item) => {
          const row = (item ?? {}) as Record<string, unknown>;
          return { label: str(row.label, 120), value: str(row.value, 200) };
        })
        .filter((item) => item.label !== '' && item.value !== '');
      return items.length === 0 ? null : { type: 'recommendations', items };
    }
    default:
      return null;
  }
}

/** The blocks as the editor posts them, reduced to known, clean blocks. Blocks without their required field are dropped. */
export function cleanBlocks(raw: unknown): ArticleBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: ArticleBlock[] = [];
  for (const item of raw.slice(0, MAX_BLOCKS)) {
    if (item && typeof item === 'object') {
      const clean = cleanBlock(item as Record<string, unknown>);
      if (clean) blocks.push(clean);
    }
  }
  return blocks;
}

const decodeEntities = (text: string) =>
  text.replaceAll('&nbsp;', ' ').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');

/** Plain-text version of the story: what search, exports and the old `content` column read. */
export function bodyFromBlocks(blocks: ArticleBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    let text = '';
    switch (block.type) {
      case 'rich_text':
        text = decodeEntities(block.html.replace(/<\/(p|li|h3|h4)>|<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '')).trim();
        break;
      case 'lead':
      case 'heading':
      case 'quote':
        text = block.text;
        break;
      case 'list':
        text = block.items.join('\n');
        break;
      case 'dish':
        text = `${block.title}\n${block.description}`.trim();
        break;
    }
    if (text !== '') parts.push(text.replace(/\n{2,}/g, '\n'));
  }
  return parts.join('\n\n');
}

/** Minutes to read a text at 200 words a minute (0 for an empty text). */
export function readingMinutes(text: string): number {
  const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  return words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
}

/** URL part from a title: lower case, no accents, dashes between words. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}
