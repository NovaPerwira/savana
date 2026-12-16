import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateNavbarDto } from './dto/create-navbar.dto.js';
import type { UpdateNavbarDto } from './dto/update-navbar.dto.js';

@Injectable()
export class NavbarsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { logo_image: true, cta_button: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.navbar.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.navbar.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Navbar not found');
    return row;
  }

  create(dto: CreateNavbarDto) {
    return this.prisma.navbar.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateNavbarDto) {
    await this.findOne(id);
    return this.prisma.navbar.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.navbar.delete({ where: { id } });
    return { id };
  }
}
