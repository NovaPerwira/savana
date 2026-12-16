import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreatePlaceItemDto } from './dto/create-place-item.dto.js';
import { UpdatePlaceItemDto } from './dto/update-place-item.dto.js';
import { PlaceItemsService } from './place-items.service.js';

@Controller()
export class PlaceItemsController {
  constructor(private readonly service: PlaceItemsService) {}

  // Visitors: read only.
  @Get('about/place-items')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/place-items/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/place-items')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/place-items/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/place-items')
  create(@Body() dto: CreatePlaceItemDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/place-items/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePlaceItemDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/place-items/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
