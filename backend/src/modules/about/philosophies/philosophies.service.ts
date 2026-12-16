import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreatePhilosophyDto } from './dto/create-philosophy.dto.js';
import type { UpdatePhilosophyDto } from './dto/update-philosophy.dto.js';

@Injectable()
export class PhilosophiesService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutPhilosophy.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.aboutPhilosophy.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
    });
    if (!row) throw new NotFoundException('About philosophy not found');
    return row;
  }

  create(dto: CreatePhilosophyDto) {
    return this.prisma.aboutPhilosophy.create({ data: dto });
  }

  async update(id: number, dto: UpdatePhilosophyDto) {
    await this.findOne(id);
    return this.prisma.aboutPhilosophy.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutPhilosophy.delete({ where: { id } });
    return { id };
  }
}
