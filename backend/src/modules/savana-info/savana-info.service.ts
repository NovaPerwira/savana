import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateSavanaInfoDto } from './dto/create-savana-info.dto.js';
import type { UpdateSavanaInfoDto } from './dto/update-savana-info.dto.js';

/** MySQL TIME columns come back as 1970-01-01 dates; the API speaks plain "HH:MM:SS". */
const toTime = (value: string) => new Date(`1970-01-01T${value.length === 5 ? `${value}:00` : value}Z`);
const fromTime = (value: Date) => value.toISOString().slice(11, 19);

type Row = { time_open: Date; time_close: Date };
const present = <T extends Row>(row: T) => ({ ...row, time_open: fromTime(row.time_open), time_close: fromTime(row.time_close) });

@Injectable()
export class SavanaInfoService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(_publicOnly = false) {
    const rows = await this.prisma.savanaInfo.findMany({ orderBy: [{ id: 'asc' }], include: { map_image: true } });
    return rows.map(present);
  }

  async findOne(id: number, _publicOnly = false) {
    const row = await this.prisma.savanaInfo.findFirst({ where: { id }, include: { map_image: true } });
    if (!row) throw new NotFoundException('Savana info not found');
    return present(row);
  }

  async create(dto: CreateSavanaInfoDto) {
    const row = await this.prisma.savanaInfo.create({
      data: {
        address: dto.address,
        time_open: toTime(dto.time_open),
        time_close: toTime(dto.time_close),
        hours_label: dto.hours_label,
        menu_title: dto.menu_title,
        map_image_id: dto.map_image_id ?? null,
      },
      include: { map_image: true },
    });
    return present(row);
  }

  async update(id: number, dto: UpdateSavanaInfoDto) {
    await this.findOne(id);
    const row = await this.prisma.savanaInfo.update({
      where: { id },
      data: {
        address: dto.address,
        time_open: dto.time_open ? toTime(dto.time_open) : undefined,
        time_close: dto.time_close ? toTime(dto.time_close) : undefined,
        hours_label: dto.hours_label,
        menu_title: dto.menu_title,
        map_image_id: dto.map_image_id === undefined ? undefined : dto.map_image_id,
      },
      include: { map_image: true },
    });
    return present(row);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.savanaInfo.delete({ where: { id } });
    return { id };
  }
}
