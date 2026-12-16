import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateNeedDto } from './dto/create-need.dto.js';
import type { UpdateNeedDto } from './dto/update-need.dto.js';

@Injectable()
export class NeedsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.need.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.need.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
    });
    if (!row) throw new NotFoundException('Need not found');
    return row;
  }

  create(dto: CreateNeedDto) {
    return this.prisma.need.create({ data: dto });
  }

  async update(id: number, dto: UpdateNeedDto) {
    await this.findOne(id);
    return this.prisma.need.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.need.delete({ where: { id } });
    return { id };
  }
}
