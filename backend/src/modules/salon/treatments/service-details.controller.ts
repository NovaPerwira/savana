import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateServiceDetailDto } from './dto/create-service-detail.dto.js';
import { UpdateServiceDetailDto } from './dto/update-service-detail.dto.js';
import { ServiceDetailsService } from './service-details.service.js';

@Controller()
export class ServiceDetailsController {
  constructor(private readonly service: ServiceDetailsService) {}

  // Visitors: read only.
  @Get('salon/service-details')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('salon/service-details/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/service-details')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/service-details/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/salon/service-details')
  create(@Body() dto: CreateServiceDetailDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/salon/service-details/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServiceDetailDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/salon/service-details/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
