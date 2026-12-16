import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateSectionPromoDto } from './dto/create-section-promo.dto.js';
import { UpdateSectionPromoDto } from './dto/update-section-promo.dto.js';
import { HomePromoService } from './home-promo.service.js';

@Controller()
export class HomePromoController {
  constructor(private readonly service: HomePromoService) {}

  // Visitors: read only.
  @Get('home/promo')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('home/promo/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/home/promo')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/home/promo/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/home/promo')
  create(@Body() dto: CreateSectionPromoDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/home/promo/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSectionPromoDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/home/promo/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
