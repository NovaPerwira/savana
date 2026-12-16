import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreatePlaceDto } from './dto/create-place.dto.js';
import type { UpdatePlaceDto } from './dto/update-place.dto.js';

@Injectable()
export class PlaceService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutPlace.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.aboutPlace.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('About place not found');
    return row;
  }

  create(dto: CreatePlaceDto) {
    return this.prisma.aboutPlace.create({ data: dto });
  }

  async update(id: number, dto: UpdatePlaceDto) {
    await this.findOne(id);
    return this.prisma.aboutPlace.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutPlace.delete({ where: { id } });
    return { id };
  }
}
