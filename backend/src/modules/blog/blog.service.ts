import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** Everything the Blog page needs, in one read-only payload. */
@Injectable()
export class BlogService {
  constructor(private readonly prisma: PrismaService) {}

  async page() {
    const [hero, latestSection, articlesSection, articles] = await Promise.all([
      this.prisma.blogHero.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.blogLatestArticle.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.blogArticlesSection.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.artikel.findMany({
        where: { status: 'published', published_at: { lte: new Date() } },
        orderBy: [{ published_at: 'desc' }, { id: 'desc' }],
        include: { thumbnail_image: true },
      }),
    ]);

    // The featured article (newest first) leads the page; with none featured, the newest published one does.
    // The rest fill the grid.
    const latest = articles.find((a) => a.featured) ?? articles[0] ?? null;
    const rest = articles.filter((a) => a !== latest);
    return {
      hero,
      latest_article: { section: latestSection, article: latest },
      articles: { section: articlesSection, items: rest },
    };
  }
}
