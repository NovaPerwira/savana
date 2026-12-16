import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateGalleryImageDto } from './dto/create-gallery-image.dto.js';
import { UpdateGalleryImageDto } from './dto/update-gallery-image.dto.js';
import { HomeGalleryService } from './home-gallery.service.js';

@Controller()
export class HomeGalleryController {
  constructor(private readonly service: HomeGalleryService) {}

  // Visitors: read only.
  @Get('home/gallery')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('home/gallery/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/home/gallery')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/home/gallery/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/home/gallery')
  create(@Body() dto: CreateGalleryImageDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/home/gallery/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGalleryImageDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/home/gallery/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
