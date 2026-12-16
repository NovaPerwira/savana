import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateHomeHeroDto } from './dto/create-home-hero.dto.js';
import type { UpdateHomeHeroDto } from './dto/update-home-hero.dto.js';

@Injectable()
export class HeroService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { background_image: true, primary_button: true, secondary_button: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.homeHero.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.homeHero.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Home hero not found');
    return row;
  }

  create(dto: CreateHomeHeroDto) {
    return this.prisma.homeHero.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateHomeHeroDto) {
    await this.findOne(id);
    return this.prisma.homeHero.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.homeHero.delete({ where: { id } });
    return { id };
  }
}
