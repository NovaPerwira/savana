import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreateSocialLinkDto } from './dto/create-social-link.dto.js';
import { UpdateSocialLinkDto } from './dto/update-social-link.dto.js';
import { SocialLinksService } from './social-links.service.js';

@Controller()
export class SocialLinksController {
  constructor(private readonly service: SocialLinksService) {}

  // Visitors: read only.
  @Get('social-links')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('social-links/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/social-links')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/social-links/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/social-links')
  create(@Body() dto: CreateSocialLinkDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/social-links/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSocialLinkDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/social-links/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
