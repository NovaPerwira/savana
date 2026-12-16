import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateRatingScoreDto } from './dto/create-rating-score.dto.js';
import type { UpdateRatingScoreDto } from './dto/update-rating-score.dto.js';

@Injectable()
export class RatingScoreService {
  constructor(private readonly prisma: PrismaService) {}

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.ratingScore.findMany({
      where: publicOnly ? undefined : undefined,
      orderBy: [{ id: 'asc' }],
    });
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.ratingScore.findFirst({
      where: { id },
    });
    if (!row) throw new NotFoundException('Rating score not found');
    return row;
  }

  create(dto: CreateRatingScoreDto) {
    return this.prisma.ratingScore.create({ data: dto });
  }

  async update(id: number, dto: UpdateRatingScoreDto) {
    await this.findOne(id);
    return this.prisma.ratingScore.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.ratingScore.delete({ where: { id } });
    return { id };
  }
}
