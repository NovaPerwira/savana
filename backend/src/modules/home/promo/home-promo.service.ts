import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateSectionPromoDto } from './dto/create-section-promo.dto.js';
import type { UpdateSectionPromoDto } from './dto/update-section-promo.dto.js';

@Injectable()
export class HomePromoService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.homePromosSection.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.homePromosSection.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Home promo section not found');
    return row;
  }

  create(dto: CreateSectionPromoDto) {
    return this.prisma.homePromosSection.create({ data: dto });
  }

  async update(id: number, dto: UpdateSectionPromoDto) {
    await this.findOne(id);
    return this.prisma.homePromosSection.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.homePromosSection.delete({ where: { id } });
    return { id };
  }
}
