import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreatePhilosophyDto } from './dto/create-philosophy.dto.js';
import { UpdatePhilosophyDto } from './dto/update-philosophy.dto.js';
import { PhilosophiesService } from './philosophies.service.js';

@Controller()
export class PhilosophiesController {
  constructor(private readonly service: PhilosophiesService) {}

  // Visitors: read only.
  @Get('about/philosophies')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/philosophies/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/philosophies')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/philosophies/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/philosophies')
  create(@Body() dto: CreatePhilosophyDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/philosophies/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePhilosophyDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/philosophies/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
