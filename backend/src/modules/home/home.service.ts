import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** Everything the Home page needs, in one read-only payload. */
@Injectable()
export class HomeService {
  constructor(private readonly prisma: PrismaService) {}

  async page() {
    const [hero, servicesSection, needs, promosSection, promos, callToAction, gallery] = await Promise.all([
      this.prisma.homeHero.findFirst({
        where: { is_active: true },
        orderBy: { id: 'desc' },
        include: { background_image: true, badge_image: true, primary_button: true, secondary_button: true },
      }),
      this.prisma.homeServicesSection.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.need.findMany({
        where: { is_active: true },
        orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
        include: {
          services_by_need: {
            where: { is_active: true },
            orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
            include: {
              category: true,
              icon_asset: true,
              asset_img_asset: true,
              _count: { select: { service_details_by_service: { where: { is_active: true } } } },
            },
          },
        },
      }),
      this.prisma.homePromosSection.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.promo.findMany({
        where: { is_active: true },
        orderBy: [{ is_primary: 'desc' }, { id: 'desc' }],
        include: { primary_button: true, asset_img_asset: true },
      }),
      this.prisma.homeCallToAction.findFirst({
        orderBy: { id: 'asc' },
        include: { primary_button: true, secondary_button: true },
      }),
      this.prisma.sectionGalleryImage.findMany({
        where: { section_id: 'home_gallery', is_active: true },
        orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
        include: { image: true },
      }),
    ]);

    return {
      hero,
      services: {
        title: servicesSection?.title ?? null,
        needs: needs.map(({ services_by_need, ...need }) => ({
          ...need,
          services: services_by_need.map(({ _count, ...service }) => ({
            ...service,
            treatment_count: _count.service_details_by_service,
          })),
        })),
      },
      promos: { title: promosSection?.title ?? null, marquee_text: promosSection?.marquee_text ?? null, items: promos },
      call_to_action: callToAction,
      gallery,
    };
  }
}
