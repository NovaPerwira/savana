import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** Everything the About page needs, in one read-only payload. */
@Injectable()
export class AboutService {
  constructor(private readonly prisma: PrismaService) {}

  async page() {
    const order = [{ sort_order: 'asc' as const }, { id: 'asc' as const }];
    const [hero, rating, philosophy, highlights, team, place, gallery, galleryImages, stripImages, treeHotspots] = await Promise.all([
      this.prisma.aboutHero.findFirst({ orderBy: { id: 'asc' }, include: { asset: true } }),
      this.prisma.ratingScore.findFirst({ orderBy: { id: 'asc' } }),
      this.prisma.aboutPhilosophy.findFirst({ where: { is_active: true }, orderBy: { id: 'asc' } }),
      this.prisma.aboutHighlight.findMany({
        where: { is_active: true },
        orderBy: order,
        include: { about_highlight_items_by_highlight: { where: { is_active: true }, orderBy: order }, tree_image: true },
      }),
      this.prisma.aboutTeam.findFirst({
        orderBy: { id: 'asc' },
        include: {
          about_team_members_by_team: { where: { is_active: true }, orderBy: order, include: { asset: true } },
        },
      }),
      this.prisma.aboutPlace.findFirst({
        orderBy: { id: 'asc' },
        include: {
          place_items_by_place: { where: { is_active: true }, orderBy: order, include: { asset_img_asset: true } },
        },
      }),
      this.prisma.aboutGallery.findFirst({ where: { is_active: true }, orderBy: { id: 'asc' } }),
      this.prisma.mediaAsset.findMany({ where: { show_in_gallery: true }, orderBy: { id: 'asc' } }),
      this.prisma.aboutStripImage.findMany({ where: { is_active: true }, orderBy: order, include: { image: true } }),
      this.prisma.aboutTreeHotspot.findMany({ where: { is_active: true }, orderBy: order }),
    ]);

    return {
      hero,
      rating,
      philosophy,
      highlights: highlights.map(({ about_highlight_items_by_highlight, ...h }) => ({
        ...h,
        items: about_highlight_items_by_highlight,
      })),
      team: team && { ...omit(team, 'about_team_members_by_team'), members: team.about_team_members_by_team },
      place: place && { ...omit(place, 'place_items_by_place'), items: place.place_items_by_place },
      gallery: gallery && { ...gallery, images: galleryImages },
      strip_images: stripImages,
      tree_hotspots: treeHotspots,
    };
  }
}

function omit<T extends object, K extends keyof T>(value: T, key: K): Omit<T, K> {
  const { [key]: _removed, ...rest } = value;
  return rest;
}
