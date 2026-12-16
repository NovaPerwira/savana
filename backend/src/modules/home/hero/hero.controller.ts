import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateHomeHeroDto } from './dto/create-home-hero.dto.js';
import { UpdateHomeHeroDto } from './dto/update-home-hero.dto.js';
import { HeroService } from './hero.service.js';

@Controller()
export class HeroController {
  constructor(private readonly service: HeroService) {}

  // Visitors: read only.
  @Get('home/hero')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('home/hero/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/home/hero')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/home/hero/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/home/hero')
  create(@Body() dto: CreateHomeHeroDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/home/hero/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHomeHeroDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/home/hero/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
