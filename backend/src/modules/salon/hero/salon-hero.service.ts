import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateSalonHeroDto } from './dto/create-salon-hero.dto.js';
import type { UpdateSalonHeroDto } from './dto/update-salon-hero.dto.js';

@Injectable()
export class SalonHeroService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { service: true, background_image_asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.salonHero.findMany({
      where: publicOnly ? undefined : undefined,
      include: this.include,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.salonHero.findFirst({
      where: { id },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Salon hero not found');
    return row;
  }

  create(dto: CreateSalonHeroDto) {
    return this.prisma.salonHero.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateSalonHeroDto) {
    await this.findOne(id);
    return this.prisma.salonHero.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.salonHero.delete({ where: { id } });
    return { id };
  }
}
