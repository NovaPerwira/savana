import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CreateRatingScoreDto } from './dto/create-rating-score.dto.js';
import { UpdateRatingScoreDto } from './dto/update-rating-score.dto.js';
import { RatingScoreService } from './rating-score.service.js';

@Controller()
export class RatingScoreController {
  constructor(private readonly service: RatingScoreService) {}

  // Visitors: read only.
  @Get('about/rating')
  findAll() {
    return this.service.findAll(true);
  }

  @Get('about/rating/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id, true);
  }

  // Admin: full access, JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/about/rating')
  findAllAdmin() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/about/rating/:id')
  findOneAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/about/rating')
  create(@Body() dto: CreateRatingScoreDto) {
    return this.service.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/about/rating/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRatingScoreDto) {
    return this.service.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('admin/about/rating/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
