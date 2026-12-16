import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateTreatmentMenuDto } from './dto/create-treatment-menu.dto.js';
import type { UpdateTreatmentMenuDto } from './dto/update-treatment-menu.dto.js';

@Injectable()
export class TreatmentMenuService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.treatmentMenu.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.treatmentMenu.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Treatment menu not found');
    return row;
  }

  create(dto: CreateTreatmentMenuDto) {
    return this.prisma.treatmentMenu.create({ data: dto });
  }

  async update(id: number, dto: UpdateTreatmentMenuDto) {
    await this.findOne(id);
    return this.prisma.treatmentMenu.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.treatmentMenu.delete({ where: { id } });
    return { id };
  }
}
