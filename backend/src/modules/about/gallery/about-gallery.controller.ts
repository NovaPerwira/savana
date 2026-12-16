import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateAboutGalleryDto } from './dto/create-about-gallery.dto.js';
import { UpdateAboutGalleryDto } from './dto/update-about-gallery.dto.js';
import { AboutGalleryService } from './about-gallery.service.js';

@Controller()
export class AboutGalleryController {
  constructor(private readonly service: AboutGalleryService) {}

  // Visitors: read only.
  @Get('about/gallery')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/gallery/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/gallery')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/gallery/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/gallery')
  create(@Body() dto: CreateAboutGalleryDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/gallery/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAboutGalleryDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/gallery/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
