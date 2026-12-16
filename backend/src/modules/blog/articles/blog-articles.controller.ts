import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateBlogArticlesDto } from './dto/create-blog-articles.dto.js';
import { UpdateBlogArticlesDto } from './dto/update-blog-articles.dto.js';
import { BlogArticlesService } from './blog-articles.service.js';

@Controller()
export class BlogArticlesController {
  constructor(private readonly service: BlogArticlesService) {}

  // Visitors: read only.
  @Get('blog/articles-section')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('blog/articles-section/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/articles-section')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/articles-section/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/blog/articles-section')
  create(@Body() dto: CreateBlogArticlesDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/blog/articles-section/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBlogArticlesDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/blog/articles-section/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
