import { Body, Controller, Delete, Get, HttpCode, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { SaveTrafficSettingsDto, TrafficQueryDto } from './dto/traffic.dto.js';
import { TrafficService } from './traffic.service.js';

// Admin only: website traffic from Google Analytics and Search Console for the CMS dashboard.
@UseGuards(JwtAuthGuard)
@Controller('admin/traffic')
export class TrafficController {
  constructor(private readonly service: TrafficService) {}

  /** Report for a period, or `{ configured: false }` plus the saved settings when Google is not connected yet. */
  @Get()
  async report(@Query() query: TrafficQueryDto) {
    const settings = this.service.settings();
    if (!this.service.configured()) return { configured: false, settings };

    if (query.refresh) this.service.flush();
    const period = this.service.period(query.from, query.to, query.days);
    return { configured: true, settings, ...(await this.service.report(period.from, period.to)) };
  }

  @Post('settings')
  @HttpCode(200)
  save(@Body() dto: SaveTrafficSettingsDto) {
    this.service.save(dto);
    return { saved: true, settings: this.service.settings() };
  }

  /** Forgets the saved ids and the uploaded key. */
  @Delete('settings')
  disconnect() {
    this.service.disconnect();
    return { settings: this.service.settings() };
  }
}
