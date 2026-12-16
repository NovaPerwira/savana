import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateBlogHeroDto } from './dto/create-blog-hero.dto.js';
import { UpdateBlogHeroDto } from './dto/update-blog-hero.dto.js';
import { BlogHeroService } from './blog-hero.service.js';

@Controller()
export class BlogHeroController {
  constructor(private readonly service: BlogHeroService) {}

  // Visitors: read only.
  @Get('blog/hero')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('blog/hero/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/hero')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/blog/hero/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/blog/hero')
  create(@Body() dto: CreateBlogHeroDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/blog/hero/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBlogHeroDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/blog/hero/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
