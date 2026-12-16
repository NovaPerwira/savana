import { Body, Controller, Delete, Get, Headers, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { ArticlesService } from './articles.service.js';

@Controller()
export class ArticlesController {
  constructor(private readonly service: ArticlesService) {}

  // Visitors: read only.
  @Get('blog/articles')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('blog/articles/slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.service.findBySlug(slug, true);
  }

  // Counts one read. The article page calls it once per browser session; crawlers are ignored here.
  @Post('blog/articles/slug/:slug/view')
  @HttpCode(204)
  async view(@Param('slug') slug: string, @Headers('user-agent') userAgent = '') {
    if (!/bot|crawl|spider|slurp|preview/i.test(userAgent)) await this.service.view(slug);
  }

  @Get('blog/articles/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  // Categories, tags and authors already in use: suggestions in the article editor.
  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/taxonomy')
  taxonomy() {
    return this.service.taxonomy();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/articles')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/articles/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/blog/articles')
  create(@Body() dto: CreateArticleDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/blog/articles/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArticleDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/blog/articles/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
