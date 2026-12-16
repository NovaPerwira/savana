import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreateMediaAssetDto } from './dto/create-media-asset.dto.js';
import { UpdateMediaAssetDto } from './dto/update-media-asset.dto.js';
import { MediaAssetsService } from './media-assets.service.js';

@Controller()
export class MediaAssetsController {
  constructor(private readonly service: MediaAssetsService) {}

  // Visitors: read only.
  @Get('media-assets')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('media-assets/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/media-assets')
  findAllAdmin() {
    return this.service.findAll();
  }

  // Declared before `:id` so "usage" is not read as an id.
  @UseGuards(JwtAuthGuard)
  @Get('admin/media-assets/usage')
  usage() {
    return this.service.usage();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/media-assets/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/media-assets')
  create(@Body() dto: CreateMediaAssetDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/media-assets/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMediaAssetDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/media-assets/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
