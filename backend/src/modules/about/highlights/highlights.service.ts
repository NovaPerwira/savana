import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateHighlightDto } from './dto/create-highlight.dto.js';
import type { UpdateHighlightDto } from './dto/update-highlight.dto.js';

@Injectable()
export class HighlightsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutHighlight.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.aboutHighlight.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
    });
    if (!row) throw new NotFoundException('About highlight not found');
    return row;
  }

  create(dto: CreateHighlightDto) {
    return this.prisma.aboutHighlight.create({ data: dto });
  }

  async update(id: number, dto: UpdateHighlightDto) {
    await this.findOne(id);
    return this.prisma.aboutHighlight.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutHighlight.delete({ where: { id } });
    return { id };
  }
}
