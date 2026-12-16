import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CreateButtonDto } from './dto/create-button.dto.js';
import { UpdateButtonDto } from './dto/update-button.dto.js';
import { ButtonsService } from './buttons.service.js';

@Controller()
export class ButtonsController {
  constructor(private readonly service: ButtonsService) {}

  // Visitors: read only.
  @Get('buttons')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('buttons/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/buttons')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/buttons/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/buttons')
  create(@Body() dto: CreateButtonDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/buttons/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateButtonDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/buttons/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
