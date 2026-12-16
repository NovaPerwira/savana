import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateHomeCtaDto } from './dto/create-home-cta.dto.js';
import type { UpdateHomeCtaDto } from './dto/update-home-cta.dto.js';

@Injectable()
export class HomeCtaService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { primary_button: true, secondary_button: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.homeCallToAction.findMany({
      where: publicOnly ? undefined : undefined,
      include: this.include,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.homeCallToAction.findFirst({
      where: { id },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Home call to action not found');
    return row;
  }

  create(dto: CreateHomeCtaDto) {
    return this.prisma.homeCallToAction.create({ data: dto as Prisma.HomeCallToActionUncheckedCreateInput, include: this.include });
  }

  async update(id: number, dto: UpdateHomeCtaDto) {
    await this.findOne(id);
    return this.prisma.homeCallToAction.update({ where: { id }, data: dto as Prisma.HomeCallToActionUncheckedUpdateInput, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.homeCallToAction.delete({ where: { id } });
    return { id };
  }
}
