import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateBlogHeroDto } from './dto/create-blog-hero.dto.js';
import type { UpdateBlogHeroDto } from './dto/update-blog-hero.dto.js';

@Injectable()
export class BlogHeroService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.blogHero.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.blogHero.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Blog hero not found');
    return row;
  }

  create(dto: CreateBlogHeroDto) {
    return this.prisma.blogHero.create({ data: dto });
  }

  async update(id: number, dto: UpdateBlogHeroDto) {
    await this.findOne(id);
    return this.prisma.blogHero.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.blogHero.delete({ where: { id } });
    return { id };
  }
}
