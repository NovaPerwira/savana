import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateTreeHotspotDto, UpdateTreeHotspotDto } from './about-extras.dto.js';
import { TreeHotspotsService } from './tree-hotspots.service.js';

// Admin only: the public About page receives these through GET /about (tree_hotspots).
@UseGuards(JwtAuthGuard)
@Controller('admin/about/tree-hotspots')
export class TreeHotspotsController {
  constructor(private readonly service: TreeHotspotsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTreeHotspotDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTreeHotspotDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
