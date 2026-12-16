import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateButtonDto } from './dto/create-button.dto.js';
import type { UpdateButtonDto } from './dto/update-button.dto.js';

@Injectable()
export class ButtonsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.button.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.button.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
    });
    if (!row) throw new NotFoundException('Button not found');
    return row;
  }

  create(dto: CreateButtonDto) {
    return this.prisma.button.create({ data: dto });
  }

  async update(id: number, dto: UpdateButtonDto) {
    await this.findOne(id);
    return this.prisma.button.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.button.delete({ where: { id } });
    return { id };
  }
}
