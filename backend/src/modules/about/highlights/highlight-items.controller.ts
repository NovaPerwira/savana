import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateHighlightItemDto } from './dto/create-highlight-item.dto.js';
import { UpdateHighlightItemDto } from './dto/update-highlight-item.dto.js';
import { HighlightItemsService } from './highlight-items.service.js';

@Controller()
export class HighlightItemsController {
  constructor(private readonly service: HighlightItemsService) {}

  // Visitors: read only.
  @Get('about/highlight-items')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/highlight-items/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/highlight-items')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/highlight-items/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/highlight-items')
  create(@Body() dto: CreateHighlightItemDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/highlight-items/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHighlightItemDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/highlight-items/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
