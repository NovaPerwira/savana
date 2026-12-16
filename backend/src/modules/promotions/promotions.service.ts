import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreatePromotionDto } from './dto/create-promotion.dto.js';
import type { UpdatePromotionDto } from './dto/update-promotion.dto.js';

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { primary_button: true, asset_img_asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.promo.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ is_primary: 'desc' }, { id: 'desc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.promo.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Promotion not found');
    return row;
  }

  create(dto: CreatePromotionDto) {
    return this.prisma.promo.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdatePromotionDto) {
    await this.findOne(id);
    return this.prisma.promo.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.promo.delete({ where: { id } });
    return { id };
  }
}
