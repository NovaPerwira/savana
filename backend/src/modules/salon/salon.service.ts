import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** Service pages (Salon & Beauty, Spa Treatments, Kids Treatments): hero plus treatment menu with prices. */
@Injectable()
export class SalonService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly heroInclude = { service: true, background_image_asset: true };

  async list() {
    return this.prisma.salonHero.findMany({ orderBy: { id: 'asc' }, include: this.heroInclude });
  }

  async page(slug: string) {
    const hero = await this.prisma.salonHero.findUnique({ where: { page_slug: slug }, include: this.heroInclude });
    if (!hero) throw new NotFoundException('Service page not found');

    const order = [{ sort_order: 'asc' as const }, { id: 'asc' as const }];
    // The hero points at one service; the page lists every service in that service's category.
    const [menu, services] = await Promise.all([
      this.prisma.treatmentMenu.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.service.findMany({
        where: { category_id: hero.service.category_id, is_active: true },
        orderBy: order,
        include: {
          icon_asset: true,
          asset_img_asset: true,
          service_details_by_service: {
            where: { is_active: true },
            orderBy: order,
            include: { service_detail_variants_by_service_detail: { where: { is_active: true }, orderBy: order } },
          },
        },
      }),
    ]);

    return {
      hero,
      highlights: services.map(({ id, name, icon_asset }) => ({ id, name, icon: icon_asset })),
      treatment_menu: {
        title: menu?.title ?? null,
        empty_note: menu?.empty_note ?? null,
        empty_link_label: menu?.empty_link_label ?? null,
        categories: services.map(({ service_details_by_service, ...service }) => ({
          ...service,
          treatments: service_details_by_service.map(({ service_detail_variants_by_service_detail, ...detail }) => ({
            ...detail,
            variants: service_detail_variants_by_service_detail,
          })),
        })),
      },
    };
  }
}
