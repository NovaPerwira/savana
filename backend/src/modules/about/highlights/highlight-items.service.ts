import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateHighlightItemDto } from './dto/create-highlight-item.dto.js';
import type { UpdateHighlightItemDto } from './dto/update-highlight-item.dto.js';

@Injectable()
export class HighlightItemsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { highlight: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutHighlightItem.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.aboutHighlightItem.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('About highlight item not found');
    return row;
  }

  create(dto: CreateHighlightItemDto) {
    return this.prisma.aboutHighlightItem.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateHighlightItemDto) {
    await this.findOne(id);
    return this.prisma.aboutHighlightItem.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutHighlightItem.delete({ where: { id } });
    return { id };
  }
}
