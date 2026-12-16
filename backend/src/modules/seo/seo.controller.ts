import { Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreateSeoPageDto } from './dto/create-seo-page.dto.js';
import { UpdateSeoPageDto } from './dto/update-seo-page.dto.js';
import { SeoService } from './seo.service.js';

@Controller()
export class SeoController {
  constructor(private readonly service: SeoService) {}

  // Visitors: one page's metadata. 404 means "no CMS entry"; the site then uses its built-in title.
  @Get('seo/:pageKey')
  async findByKey(@Param('pageKey') pageKey: string) {
    const row = await this.service.findByKey(pageKey);
    if (!row) throw new NotFoundException('No SEO entry for this page');
    return row;
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/seo-pages')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/seo-pages/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/seo-pages')
  create(@Body() dto: CreateSeoPageDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/seo-pages/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSeoPageDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/seo-pages/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
