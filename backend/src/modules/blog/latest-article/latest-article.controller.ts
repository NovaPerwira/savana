import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateLatestArticleDto } from './dto/create-latest-article.dto.js';
import { UpdateLatestArticleDto } from './dto/update-latest-article.dto.js';
import { LatestArticleService } from './latest-article.service.js';

@Controller()
export class LatestArticleController {
  constructor(private readonly service: LatestArticleService) {}

  // Visitors: read only.
  @Get('blog/latest-article')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('blog/latest-article/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/latest-article')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/latest-article/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/blog/latest-article')
  create(@Body() dto: CreateLatestArticleDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/blog/latest-article/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLatestArticleDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/blog/latest-article/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
