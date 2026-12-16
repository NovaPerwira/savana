import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateHomeCtaDto } from './dto/create-home-cta.dto.js';
import { UpdateHomeCtaDto } from './dto/update-home-cta.dto.js';
import { HomeCtaService } from './home-cta.service.js';

@Controller()
export class HomeCtaController {
  constructor(private readonly service: HomeCtaService) {}

  // Visitors: read only.
  @Get('home/call-to-action')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('home/call-to-action/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/home/call-to-action')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/home/call-to-action/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/home/call-to-action')
  create(@Body() dto: CreateHomeCtaDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/home/call-to-action/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHomeCtaDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/home/call-to-action/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
