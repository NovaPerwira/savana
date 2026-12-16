import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateTeamMemberDto } from './dto/create-team-member.dto.js';
import type { UpdateTeamMemberDto } from './dto/update-team-member.dto.js';

@Injectable()
export class TeamMembersService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { team: true, asset: true };

  /** `publicOnly` is what visitors see; the admin lists everything. */
  findAll(publicOnly = false) {
    return this.prisma.aboutTeamMember.findMany({
      where: publicOnly ? { is_active: true } : undefined,
      include: this.include,
      orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: number, publicOnly = false) {
    const row = await this.prisma.aboutTeamMember.findFirst({
      where: { id, ...(publicOnly ? { is_active: true } : {}) },
      include: this.include,
    });
    if (!row) throw new NotFoundException('Team member not found');
    return row;
  }

  create(dto: CreateTeamMemberDto) {
    return this.prisma.aboutTeamMember.create({ data: dto, include: this.include });
  }

  async update(id: number, dto: UpdateTeamMemberDto) {
    await this.findOne(id);
    return this.prisma.aboutTeamMember.update({ where: { id }, data: dto, include: this.include });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.aboutTeamMember.delete({ where: { id } });
    return { id };
  }
}
