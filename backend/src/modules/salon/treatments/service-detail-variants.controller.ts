import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateServiceDetailVariantDto } from './dto/create-service-detail-variant.dto.js';
import { UpdateServiceDetailVariantDto } from './dto/update-service-detail-variant.dto.js';
import { ServiceDetailVariantsService } from './service-detail-variants.service.js';

@Controller()
export class ServiceDetailVariantsController {
  constructor(private readonly service: ServiceDetailVariantsService) {}

  // Visitors: read only.
  @Get('salon/service-detail-variants')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('salon/service-detail-variants/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/service-detail-variants')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/salon/service-detail-variants/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/salon/service-detail-variants')
  create(@Body() dto: CreateServiceDetailVariantDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/salon/service-detail-variants/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServiceDetailVariantDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/salon/service-detail-variants/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
