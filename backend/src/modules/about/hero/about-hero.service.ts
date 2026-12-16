import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateAboutHeroDto } from './dto/create-about-hero.dto.js';
import type { UpdateAboutHeroDto } from './dto/update-about-hero.dto.js';

@Injectable()
export class AboutHeroService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutHero.findMany({
      where: publicOnly ? undefined : undefined,
      include: this.include,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.aboutHero.findFirst({
      where: { id },
      include: this.include,
    });
    if (!row) throw new NotFoundException('About hero not found');
    return row;
  }

  create(dto: CreateAboutHeroDto) {
    return this.prisma.aboutHero.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateAboutHeroDto) {
    await this.findOne(id);
    return this.prisma.aboutHero.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutHero.delete({ where: { id } });
    return { id };
  }
}
