import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** One row of "Recently updated": which CMS resource it belongs to, so the panel can link there. */
export type RecentItem = { resource: string; label: string; title: string; updated_at: Date };

/**
 * Data for the CMS start page (dashboard) and the content export. Only the content tables are read:
 * accounts live in center-cms, so they never appear here.
 */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const now = new Date();
    const [services, servicesActive, articles, articlesPublished, promos, promosActive, gallery, recent] = await Promise.all([
      this.prisma.service.count(),
      this.prisma.service.count({ where: { is_active: true } }),
      this.prisma.artikel.count(),
      this.prisma.artikel.count({ where: { status: 'published', published_at: { lte: now } } }),
      this.prisma.promo.count(),
      this.prisma.promo.count({ where: { is_active: true } }),
      this.prisma.sectionGalleryImage.count(),
      this.recentItems(),
    ]);

    return {
      stats: [
        { key: 'services', label: 'Treatments', value: services, hint: `${servicesActive} active`, resource: 'services/services' },
        { key: 'articles', label: 'Articles', value: articles, hint: `${articlesPublished} published`, resource: 'blog/articles' },
        { key: 'promos', label: 'Promotions', value: promos, hint: `${promosActive} active`, resource: 'promotions' },
        { key: 'gallery', label: 'Home photos', value: gallery, hint: 'Photo strip on the Home page', resource: 'home/gallery' },
      ],
      recent,
    };
  }

  /** The five most recently changed rows across the main tables, newest first. */
  private async recentItems(): Promise<RecentItem[]> {
    const [services, promos, articles, seo, buttons, heroes] = await Promise.all([
      this.prisma.service.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { name: true, updated_at: true } }),
      this.prisma.promo.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { title: true, updated_at: true } }),
      this.prisma.artikel.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { title: true, updated_at: true } }),
      this.prisma.seoPage.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { page_key: true, updated_at: true } }),
      this.prisma.button.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { default_label: true, updated_at: true } }),
      this.prisma.homeHero.findMany({ orderBy: { updated_at: 'desc' }, take: 5, select: { title_top: true, updated_at: true } }),
    ]);

    const items: RecentItem[] = [
      ...services.map((r) => ({ resource: 'services/services', label: 'Treatment', title: r.name, updated_at: r.updated_at })),
      ...promos.map((r) => ({ resource: 'promotions', label: 'Promo', title: r.title, updated_at: r.updated_at })),
      ...articles.map((r) => ({ resource: 'blog/articles', label: 'Article', title: r.title, updated_at: r.updated_at })),
      ...seo.map((r) => ({ resource: 'site/seo', label: 'SEO page', title: r.page_key, updated_at: r.updated_at })),
      ...buttons.map((r) => ({ resource: 'site/buttons', label: 'Button', title: r.default_label, updated_at: r.updated_at })),
      ...heroes.map((r) => ({ resource: 'home/hero', label: 'Home hero', title: r.title_top, updated_at: r.updated_at })),
    ];
    return items.sort((a, b) => b.updated_at.getTime() - a.updated_at.getTime()).slice(0, 5);
  }

  /** Every content table as it is stored, drafts and inactive rows included. Used by the CMS export button. */
  async exportAll() {
    const p = this.prisma;
    const tables: Record<string, () => Promise<unknown[]>> = {
      media_assets: () => p.mediaAsset.findMany(),
      buttons: () => p.button.findMany(),
      social_links: () => p.socialLink.findMany(),
      savana_info: () => p.savanaInfo.findMany(),
      navbars: () => p.navbar.findMany(),
      navigation_items: () => p.navigationItem.findMany(),
      home_hero: () => p.homeHero.findMany(),
      home_services_section: () => p.homeServicesSection.findMany(),
      home_promos_section: () => p.homePromosSection.findMany(),
      home_call_to_action: () => p.homeCallToAction.findMany(),
      section_gallery_images: () => p.sectionGalleryImage.findMany(),
      needs: () => p.need.findMany(),
      service_categories: () => p.serviceCategory.findMany(),
      services: () => p.service.findMany(),
      promos: () => p.promo.findMany(),
      salon_heroes: () => p.salonHero.findMany(),
      treatment_menus: () => p.treatmentMenu.findMany(),
      service_details: () => p.serviceDetail.findMany(),
      service_detail_variants: () => p.serviceDetailVariant.findMany(),
      about_hero: () => p.aboutHero.findMany(),
      rating_scores: () => p.ratingScore.findMany(),
      about_philosophies: () => p.aboutPhilosophy.findMany(),
      about_highlights: () => p.aboutHighlight.findMany(),
      about_highlight_items: () => p.aboutHighlightItem.findMany(),
      about_teams: () => p.aboutTeam.findMany(),
      about_team_members: () => p.aboutTeamMember.findMany(),
      about_places: () => p.aboutPlace.findMany(),
      place_items: () => p.placeItem.findMany(),
      about_gallery: () => p.aboutGallery.findMany(),
      blog_hero: () => p.blogHero.findMany(),
      blog_latest_article: () => p.blogLatestArticle.findMany(),
      blog_articles_section: () => p.blogArticlesSection.findMany(),
      artikels: () => p.artikel.findMany(),
      seo_pages: () => p.seoPage.findMany(),
    };

    const entries = await Promise.all(Object.entries(tables).map(async ([name, read]) => [name, await read()] as const));
    return { exported_at: new Date().toISOString(), tables: Object.fromEntries(entries) };
  }
}
