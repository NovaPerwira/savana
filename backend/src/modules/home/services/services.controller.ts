import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateSectionServicesDto } from './dto/create-section-services.dto.js';
import { UpdateSectionServicesDto } from './dto/update-section-services.dto.js';
import { HomeServicesService } from './home-services.service.js';

@Controller()
export class ServicesController {
  constructor(private readonly service: HomeServicesService) {}

  // Visitors: read only.
  @Get('home/services')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('home/services/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/home/services')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/home/services/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/home/services')
  create(@Body() dto: CreateSectionServicesDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/home/services/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSectionServicesDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/home/services/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
