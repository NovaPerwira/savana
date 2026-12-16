import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateSeoPageDto } from './dto/create-seo-page.dto.js';
import type { UpdateSeoPageDto } from './dto/update-seo-page.dto.js';

@Injectable()
export class SeoService {
  constructor(private readonly prisma: PrismaService) {}

  /** Visitors read one page by its key. Returns null when the CMS has no row, so the site keeps its own title. */
  findByKey(pageKey: string) {
    return this.prisma.seoPage.findUnique({ where: { page_key: pageKey }, include: { share_image: true } });
  }

  findAll() {
    return this.prisma.seoPage.findMany({ orderBy: [{ page_key: 'asc' }], include: { share_image: true } });
  }

  async findOne(id: number) {
    const row = await this.prisma.seoPage.findFirst({ where: { id }, include: { share_image: true } });
    if (!row) throw new NotFoundException('SEO page not found');
    return row;
  }

  create(dto: CreateSeoPageDto) {
    return this.prisma.seoPage.create({ data: dto, include: { share_image: true } });
  }

  async update(id: number, dto: UpdateSeoPageDto) {
    await this.findOne(id);
    return this.prisma.seoPage.update({ where: { id }, data: dto, include: { share_image: true } });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.seoPage.delete({ where: { id } });
    return { id };
  }
}
