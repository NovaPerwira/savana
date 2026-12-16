import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateTreeHotspotDto, UpdateTreeHotspotDto } from './about-extras.dto.js';

/** Labelled tags on the About tree illustration (for example "Roots" and "Trunk"). */
@Injectable()
export class TreeHotspotsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.aboutTreeHotspot.findMany({ orderBy: [{ sort_order: 'asc' }, { id: 'asc' }] });
  }

  async findOne(id: number) {
    const row = await this.prisma.aboutTreeHotspot.findFirst({ where: { id } });
    if (!row) throw new NotFoundException('Tree hotspot not found');
    return row;
  }

  create(dto: CreateTreeHotspotDto) {
    return this.prisma.aboutTreeHotspot.create({ data: dto });
  }

  async update(id: number, dto: UpdateTreeHotspotDto) {
    await this.findOne(id);
    return this.prisma.aboutTreeHotspot.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutTreeHotspot.delete({ where: { id } });
    return { id };
  }
}
