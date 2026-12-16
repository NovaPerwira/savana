import { Controller, Get, Param } from '@nestjs/common';
import { SalonService } from './salon.service.js';

@Controller()
export class SalonController {
  constructor(private readonly service: SalonService) {}

  /** Visitors: the service pages for the Treatments dropdown. */
  @Get('salon/pages')
  list() {
    return this.service.list();
  }

  /** Visitors: one service page by `page_slug` (e.g. spa-treatments). */
  @Get('salon/pages/:slug')
  page(@Param('slug') slug: string) {
    return this.service.page(slug);
  }
}
