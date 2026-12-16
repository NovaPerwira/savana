import { unlink } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { Injectable, NotFoundException } from '@nestjs/common';
import { appConfig } from '../../config/app.config.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateMediaAssetDto } from './dto/create-media-asset.dto.js';
import type { UpdateMediaAssetDto } from './dto/update-media-asset.dto.js';

/**
 * Where each photo can be used: the relations of MediaAsset in schema.prisma, with the name shown in the CMS and the
 * CMS resource that edits it. Add a line here when a new table points at media_assets.
 */
const PLACES = {
  social_links_by_asset_icon_asset: ['Social icon', 'site/social-links'],
  home_hero_by_background_image: ['Home hero photo', 'home/hero'],
  home_hero_by_badge_image: ['Home promo card photo', 'home/hero'],
  section_gallery_images_by_image: ['Home photo strip', 'home/gallery'],
  services_by_icon_asset: ['Service icon', 'services/services'],
  services_by_asset_img_asset: ['Service card photo', 'services/services'],
  promos_by_asset_img_asset: ['Offer photo', 'promotions'],
  salon_hero_by_background_image_asset: ['Treatments page hero', 'salon/hero'],
  about_hero_by_asset: ['Sanctuary hero photo', 'about/hero'],
  about_team_members_by_asset: ['Team photo', 'about/team-members'],
  place_items_by_asset_img_asset: ['Space photo', 'about/place-items'],
  artikels_by_thumbnail_image: ['Article thumbnail', 'blog/articles'],
  artikels_by_social_image: ['Article share image', 'blog/articles'],
  navbars_by_logo_image: ['Logo', 'site/navbars'],
  seo_pages_by_share_image: ['Share image', 'site/seo'],
  savana_infos_by_map_image: ['Footer map', 'site/info'],
  about_highlights_by_tree_image: ['Tree illustration', 'about/highlights'],
  about_strip_images_by_image: ['Sanctuary photo strip', 'about/strip-images'],
} as const;

const COUNT_SELECT = Object.fromEntries(Object.keys(PLACES).map((key) => [key, true])) as Record<keyof typeof PLACES, true>;

export type MediaUsage = { place: string; resource: string; count: number };

@Injectable()
export class MediaAssetsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.mediaAsset.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'desc' }],
    });
  }

  /** Per photo id: the places it is used (empty list = unused). The gallery flag counts as a use. */
  async usage(): Promise<Record<number, MediaUsage[]>> {
    const rows = await this.prisma.mediaAsset.findMany({
      select: { id: true, show_in_gallery: true, _count: { select: COUNT_SELECT } },
    });
    const result: Record<number, MediaUsage[]> = {};
    for (const row of rows) {
      const used: MediaUsage[] = [];
      for (const [key, [place, resource]] of Object.entries(PLACES)) {
        const count = row._count[key as keyof typeof PLACES];
        if (count > 0) used.push({ place, resource, count });
      }
      if (row.show_in_gallery) used.push({ place: 'Sanctuary gallery', resource: 'about/gallery', count: 1 });
      result[row.id] = used;
    }
    return result;
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.mediaAsset.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Media asset not found');
    return row;
  }

  create(dto: CreateMediaAssetDto) {
    return this.prisma.mediaAsset.create({ data: dto });
  }

  async update(id: number, dto: UpdateMediaAssetDto) {
    await this.findOne(id);
    return this.prisma.mediaAsset.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    const asset = await this.findOne(id);
    await this.prisma.mediaAsset.delete({ where: { id } });
    // Uploaded files live in the uploads folder and would pile up there; the photos bundled with the website
    // (/figma/...) are part of the site and stay. Only the file name is used, never a path from the database.
    if (asset.file_path.startsWith('/storage/')) {
      await unlink(join(resolve(appConfig().uploadsDir), basename(asset.file_path))).catch(() => undefined);
    }
    return { id };
  }
}
