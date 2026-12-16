import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreatePlaceItemDto } from './dto/create-place-item.dto.js';
import type { UpdatePlaceItemDto } from './dto/update-place-item.dto.js';

@Injectable()
export class PlaceItemsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { place: true, asset_img_asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.placeItem.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.placeItem.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Place item not found');
    return row;
  }

  create(dto: CreatePlaceItemDto) {
    return this.prisma.placeItem.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdatePlaceItemDto) {
    await this.findOne(id);
    return this.prisma.placeItem.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.placeItem.delete({ where: { id } });
    return { id };
  }
}
