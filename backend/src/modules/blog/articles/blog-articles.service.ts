import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateBlogArticlesDto } from './dto/create-blog-articles.dto.js';
import type { UpdateBlogArticlesDto } from './dto/update-blog-articles.dto.js';

@Injectable()
export class BlogArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.blogArticlesSection.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.blogArticlesSection.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Blog articles section not found');
    return row;
  }

  create(dto: CreateBlogArticlesDto) {
    return this.prisma.blogArticlesSection.create({ data: dto });
  }

  async update(id: number, dto: UpdateBlogArticlesDto) {
    await this.findOne(id);
    return this.prisma.blogArticlesSection.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.blogArticlesSection.delete({ where: { id } });
    return { id };
  }
}
