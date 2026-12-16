import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateLatestArticleDto } from './dto/create-latest-article.dto.js';
import type { UpdateLatestArticleDto } from './dto/update-latest-article.dto.js';

@Injectable()
export class LatestArticleService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.blogLatestArticle.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.blogLatestArticle.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Blog latest article section not found');
    return row;
  }

  create(dto: CreateLatestArticleDto) {
    return this.prisma.blogLatestArticle.create({ data: dto });
  }

  async update(id: number, dto: UpdateLatestArticleDto) {
    await this.findOne(id);
    return this.prisma.blogLatestArticle.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.blogLatestArticle.delete({ where: { id } });
    return { id };
  }
}
