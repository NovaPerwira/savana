import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateAboutGalleryDto } from './dto/create-about-gallery.dto.js';
import type { UpdateAboutGalleryDto } from './dto/update-about-gallery.dto.js';

@Injectable()
export class AboutGalleryService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutGallery.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.aboutGallery.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
    });
    if (!row) throw new NotFoundException('About gallery not found');
    return row;
  }

  create(dto: CreateAboutGalleryDto) {
    return this.prisma.aboutGallery.create({ data: dto });
  }

  async update(id: number, dto: UpdateAboutGalleryDto) {
    await this.findOne(id);
    return this.prisma.aboutGallery.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutGallery.delete({ where: { id } });
    return { id };
  }
}
