import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateGalleryImageDto } from './dto/create-gallery-image.dto.js';
import type { UpdateGalleryImageDto } from './dto/update-gallery-image.dto.js';

@Injectable()
export class HomeGalleryService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { image: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.sectionGalleryImage.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.sectionGalleryImage.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Gallery image not found');
    return row;
  }

  create(dto: CreateGalleryImageDto) {
    return this.prisma.sectionGalleryImage.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateGalleryImageDto) {
    await this.findOne(id);
    return this.prisma.sectionGalleryImage.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.sectionGalleryImage.delete({ where: { id } });
    return { id };
  }
}
