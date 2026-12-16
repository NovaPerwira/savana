import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateSocialLinkDto } from './dto/create-social-link.dto.js';
import type { UpdateSocialLinkDto } from './dto/update-social-link.dto.js';

@Injectable()
export class SocialLinksService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { asset_icon_asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.socialLink.findMany({
      where: publicOnly ? undefined : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.socialLink.findFirst({
      where: { id },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Social link not found');
    return row;
  }

  create(dto: CreateSocialLinkDto) {
    return this.prisma.socialLink.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateSocialLinkDto) {
    await this.findOne(id);
    return this.prisma.socialLink.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.socialLink.delete({ where: { id } });
    return { id };
  }
}
