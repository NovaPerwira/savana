import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateServiceDetailDto } from './dto/create-service-detail.dto.js';
import type { UpdateServiceDetailDto } from './dto/update-service-detail.dto.js';

@Injectable()
export class ServiceDetailsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { service: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.serviceDetail.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.serviceDetail.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Service detail not found');
    return row;
  }

  create(dto: CreateServiceDetailDto) {
    return this.prisma.serviceDetail.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateServiceDetailDto) {
    await this.findOne(id);
    return this.prisma.serviceDetail.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.serviceDetail.delete({ where: { id } });
    return { id };
  }
}
