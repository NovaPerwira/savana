import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateNavigationItemDto } from './dto/create-navigation-item.dto.js';
import { UpdateNavigationItemDto } from './dto/update-navigation-item.dto.js';
import { NavigationItemsService } from './navigation-items.service.js';

@Controller()
export class NavigationItemsController {
  constructor(private readonly service: NavigationItemsService) {}

  // Visitors: read only.
  @Get('navigation/items')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('navigation/items/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/navigation/items')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/navigation/items/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/navigation/items')
  create(@Body() dto: CreateNavigationItemDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/navigation/items/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateNavigationItemDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/navigation/items/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
