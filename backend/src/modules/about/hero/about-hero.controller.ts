import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateAboutHeroDto } from './dto/create-about-hero.dto.js';
import { UpdateAboutHeroDto } from './dto/update-about-hero.dto.js';
import { AboutHeroService } from './about-hero.service.js';

@Controller()
export class AboutHeroController {
  constructor(private readonly service: AboutHeroService) {}

  // Visitors: read only.
  @Get('about/hero')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/hero/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/hero')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/hero/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/hero')
  create(@Body() dto: CreateAboutHeroDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/hero/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAboutHeroDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/hero/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
