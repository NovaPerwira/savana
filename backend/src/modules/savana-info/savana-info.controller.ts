import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreateSavanaInfoDto } from './dto/create-savana-info.dto.js';
import { UpdateSavanaInfoDto } from './dto/update-savana-info.dto.js';
import { SavanaInfoService } from './savana-info.service.js';

@Controller()
export class SavanaInfoController {
  constructor(private readonly service: SavanaInfoService) {}

  // Visitors: read only.
  @Get('savana-info')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('savana-info/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/savana-info')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/savana-info/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/savana-info')
  create(@Body() dto: CreateSavanaInfoDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/savana-info/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSavanaInfoDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/savana-info/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
