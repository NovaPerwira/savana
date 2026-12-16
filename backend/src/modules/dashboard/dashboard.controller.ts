import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';

// Admin only: the CMS start page and the content export. Every route needs a center-cms token for Savana.
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('dashboard')
  summary() {
    return this.service.summary();
  }

  @Get('export')
  exportAll() {
    return this.service.exportAll();
  }
}
