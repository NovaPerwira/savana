import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateTreatmentMenuDto } from './dto/create-treatment-menu.dto.js';
import { UpdateTreatmentMenuDto } from './dto/update-treatment-menu.dto.js';
import { TreatmentMenuService } from './treatment-menu.service.js';

@Controller()
export class TreatmentMenuController {
  constructor(private readonly service: TreatmentMenuService) {}

  // Visitors: read only.
  @Get('salon/treatment-menu')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('salon/treatment-menu/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/treatment-menu')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/treatment-menu/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/salon/treatment-menu')
  create(@Body() dto: CreateTreatmentMenuDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/salon/treatment-menu/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTreatmentMenuDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/salon/treatment-menu/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
