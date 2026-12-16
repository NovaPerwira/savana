import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateNavigationItemDto } from './dto/create-navigation-item.dto.js';
import type { UpdateNavigationItemDto } from './dto/update-navigation-item.dto.js';

@Injectable()
export class NavigationItemsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { navbar: true, children: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.navigationItem.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.navigationItem.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Navigation item not found');
    return row;
  }

  create(dto: CreateNavigationItemDto) {
    return this.prisma.navigationItem.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateNavigationItemDto) {
    await this.findOne(id);
    return this.prisma.navigationItem.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.navigationItem.delete({ where: { id } });
    return { id };
  }
}
