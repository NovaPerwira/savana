import { BadRequestException, Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { SetSectionVisibilityDto } from './dto/set-section-visibility.dto.js';
import { SectionsService } from './sections.service.js';

const KEY = /^[a-z0-9-]{1,60}$/;

@Controller()
export class SectionsController {
  constructor(private readonly service: SectionsService) {}

  // Visitors: which sections the website must skip.
  @Get('sections/hidden')
  hidden() {
    return this.service.hidden();
  }

  // Admin: same list, and the switch. JWT required.
  @UseGuards(JwtAuthGuard)
  @Get('admin/sections/hidden')
  hiddenAdmin() {
    return this.service.hidden();
  }

  @UseGuards(JwtAuthGuard)
  @Post('admin/sections/:page/:section/visibility')
  setVisibility(@Param('page') page: string, @Param('section') section: string, @Body() dto: SetSectionVisibilityDto) {
    if (!KEY.test(page) || !KEY.test(section)) throw new BadRequestException('Unknown page or section');
    return this.service.setHidden(page, section, dto.hidden);
  }
}
