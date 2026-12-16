import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateSalonHeroDto } from './dto/create-salon-hero.dto.js';
import { UpdateSalonHeroDto } from './dto/update-salon-hero.dto.js';
import { SalonHeroService } from './salon-hero.service.js';

@Controller()
export class SalonHeroController {
  constructor(private readonly service: SalonHeroService) {}

  // Visitors: read only.
  @Get('salon/hero')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('salon/hero/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/hero')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/hero/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/salon/hero')
  create(@Body() dto: CreateSalonHeroDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/salon/hero/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSalonHeroDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/salon/hero/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
