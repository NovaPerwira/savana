import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { type ArticleBlock, bodyFromBlocks, cleanBlocks, cleanStrings, readingMinutes, slugify } from './article-blocks.js';
import type { CreateArticleDto } from './dto/create-article.dto.js';
import type { UpdateArticleDto } from './dto/update-article.dto.js';

const published = () => ({ status: 'published', published_at: { lte: new Date() } });

const MAX_VIEWS_PER_MINUTE = 20;

@Injectable()
export class ArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { thumbnail_image: true, social_image: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.artikel.findMany({
      where: publicOnly ? published() : undefined,
      include: this.include,
      orderBy: [{ published_at: 'desc' }, { id: 'desc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.artikel.findFirst({
      where: { id, ...(publicOnly ? published() : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Article not found');
    return publicOnly ? this.withBlockImages(row) : row;
  }

  async findBySlug(slug: string, publicOnly = false) {
    const row = await this.prisma.artikel.findFirst({
      where: { slug, ...(publicOnly ? published() : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Article not found');
    return publicOnly ? this.withBlockImages(row) : row;
  }

  async create(dto: CreateArticleDto) {
    const data = await this.prepare(dto);
    return this.prisma.artikel.create({ data: data as Prisma.ArtikelUncheckedCreateInput, include: this.include });
  }

  async update(id: number, dto: UpdateArticleDto) {
    const old = await this.findOne(id);
    const data = await this.prepare(dto, old);
    return this.prisma.artikel.update({ where: { id }, data: data as Prisma.ArtikelUncheckedUpdateInput, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.artikel.delete({ where: { id } });
    return { id };
  }

  /** Categories, tags and authors already used by articles: suggestions in the editor. */
  async taxonomy() {
    const rows = await this.prisma.artikel.findMany({ select: { categories: true, tags: true, author_name: true } });
    const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));
    const strings = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);
    return {
      categories: unique(rows.flatMap((r) => strings(r.categories))),
      tags: unique(rows.flatMap((r) => strings(r.tags))),
      authors: unique(rows.map((r) => r.author_name).filter((a): a is string => !!a)),
    };
  }

  /** When each article was read in the last minute: a cheap brake, so the counter cannot be pumped up with a loop. */
  private readonly recentViews = new Map<string, number[]>();

  /** Counts one read of a published article. A raw update, so `updated_at` (the "recently updated" list) is untouched. */
  async view(slug: string) {
    const now = Date.now();
    const recent = (this.recentViews.get(slug) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= MAX_VIEWS_PER_MINUTE) return;
    recent.push(now);
    this.recentViews.set(slug, recent);
    // Slugs come from the URL: keep the memory bounded.
    if (this.recentViews.size > 500) this.recentViews.delete(this.recentViews.keys().next().value as string);

    await this.prisma.$executeRaw`UPDATE artikels SET views = views + 1 WHERE slug = ${slug} AND status = 'published' AND published_at <= NOW()`;
  }

  /**
   * Turns what the editor sent into what is stored: clean blocks (and the plain-text `content` made from them),
   * clean taxonomy, a unique slug that stays fixed once the article is published, reading time and publish date.
   */
  private async prepare(dto: CreateArticleDto | UpdateArticleDto, old?: { id: number; slug: string; status: string; content: string | null; published_at: Date | null; title: string }) {
    const { blocks, categories, tags, ...rest } = dto;
    const data: Record<string, unknown> = { ...rest };

    if (blocks !== undefined) {
      const clean = cleanBlocks(blocks);
      data.blocks = clean as unknown as Prisma.InputJsonValue;
      data.content = bodyFromBlocks(clean);
    }
    if (categories !== undefined) data.categories = cleanStrings(categories, 10, 120);
    if (tags !== undefined) data.tags = cleanStrings(tags, 20, 40);

    // An explicit empty reading time means "work it out from the story".
    if (dto.reading_time_min !== undefined) {
      const text = typeof data.content === 'string' ? data.content : (old?.content ?? '');
      data.reading_time_min = dto.reading_time_min && dto.reading_time_min > 0 ? dto.reading_time_min : readingMinutes(text) || null;
    }

    // A published article keeps its URL, so links to it never break.
    const asked = dto.slug?.trim() ? slugify(dto.slug) : '';
    const wanted = old?.status === 'published' ? old.slug : asked || old?.slug || slugify(dto.title ?? '');
    if (wanted !== old?.slug || old === undefined) data.slug = await this.uniqueSlug(wanted || 'article', old?.id);
    else delete data.slug;

    const status = dto.status ?? old?.status;
    // The column keeps whole seconds and MySQL rounds up: cut to the second so "published now" is not a moment in the future.
    if (status === 'published' && !dto.published_at && !old?.published_at) data.published_at = new Date(Math.floor(Date.now() / 1000) * 1000).toISOString();

    return data;
  }

  private async uniqueSlug(base: string, exceptId?: number) {
    let slug = base;
    for (let n = 2; await this.prisma.artikel.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } }); n++) {
      slug = `${base}-${n}`;
    }
    return slug;
  }

  /** Visitors get each image block with its file path, because the editor stores media ids. */
  private async withBlockImages<T extends { blocks: Prisma.JsonValue }>(row: T) {
    const blocks = (Array.isArray(row.blocks) ? row.blocks : []) as unknown as ArticleBlock[];
    const ids = [...new Set(blocks.flatMap((b) => (b.type === 'image' || b.type === 'dish') && b.image_id ? [b.image_id] : []))];
    const media = ids.length > 0 ? await this.prisma.mediaAsset.findMany({ where: { id: { in: ids } } }) : [];
    const byId = new Map(media.map((m) => [m.id, m]));
    return {
      ...row,
      blocks: blocks.map((b) =>
        b.type === 'image' || b.type === 'dish' ? { ...b, image: b.image_id ? (byId.get(b.image_id) ?? null) : null } : b,
      ),
    };
  }
}
