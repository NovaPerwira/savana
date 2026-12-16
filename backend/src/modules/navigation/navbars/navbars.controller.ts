import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateNavbarDto } from './dto/create-navbar.dto.js';
import { UpdateNavbarDto } from './dto/update-navbar.dto.js';
import { NavbarsService } from './navbars.service.js';

@Controller()
export class NavbarsController {
  constructor(private readonly service: NavbarsService) {}

  // Visitors: read only.
  @Get('navigation/navbars')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('navigation/navbars/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/navigation/navbars')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/navigation/navbars/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/navigation/navbars')
  create(@Body() dto: CreateNavbarDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/navigation/navbars/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateNavbarDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/navigation/navbars/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
