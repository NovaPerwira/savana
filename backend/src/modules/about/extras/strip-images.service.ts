import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateStripImageDto, UpdateStripImageDto } from './about-extras.dto.js';

/** Photos of the strip beside the About accordion. */
@Injectable()
export class StripImagesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.aboutStripImage.findMany({ orderBy: [{ sort_order: 'asc' }, { id: 'asc' }], include: { image: true } });
  }

  async findOne(id: number) {
    const row = await this.prisma.aboutStripImage.findFirst({ where: { id }, include: { image: true } });
    if (!row) throw new NotFoundException('Strip image not found');
    return row;
  }

  create(dto: CreateStripImageDto) {
    return this.prisma.aboutStripImage.create({ data: dto, include: { image: true } });
  }

  async update(id: number, dto: UpdateStripImageDto) {
    await this.findOne(id);
    return this.prisma.aboutStripImage.update({ where: { id }, data: dto, include: { image: true } });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutStripImage.delete({ where: { id } });
    return { id };
  }
}
