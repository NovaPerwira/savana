import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateServiceDetailVariantDto } from './dto/create-service-detail-variant.dto.js';
import type { UpdateServiceDetailVariantDto } from './dto/update-service-detail-variant.dto.js';

@Injectable()
export class ServiceDetailVariantsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { service_detail: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.serviceDetailVariant.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.serviceDetailVariant.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Service detail variant not found');
    return row;
  }

  create(dto: CreateServiceDetailVariantDto) {
    return this.prisma.serviceDetailVariant.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateServiceDetailVariantDto) {
    await this.findOne(id);
    return this.prisma.serviceDetailVariant.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.serviceDetailVariant.delete({ where: { id } });
    return { id };
  }
}
