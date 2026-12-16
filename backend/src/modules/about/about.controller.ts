import { Controller, Get } from '@nestjs/common';
import { AboutService } from './about.service.js';

@Controller()
export class AboutController {
  constructor(private readonly service: AboutService) {}

  /** Visitors: the whole About page in one request. */
  @Get('about')
  page() {
    return this.service.page();
  }
}
