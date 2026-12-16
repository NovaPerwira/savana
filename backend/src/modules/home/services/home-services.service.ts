import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateSectionServicesDto } from './dto/create-section-services.dto.js';
import type { UpdateSectionServicesDto } from './dto/update-section-services.dto.js';

@Injectable()
export class HomeServicesService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.homeServicesSection.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.homeServicesSection.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Home services section not found');
    return row;
  }

  create(dto: CreateSectionServicesDto) {
    return this.prisma.homeServicesSection.create({ data: dto });
  }

  async update(id: number, dto: UpdateSectionServicesDto) {
    await this.findOne(id);
    return this.prisma.homeServicesSection.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.homeServicesSection.delete({ where: { id } });
    return { id };
  }
}
