import { Controller, Get } from '@nestjs/common';
import { HomeService } from './home.service.js';

@Controller()
export class HomeController {
  constructor(private readonly service: HomeService) {}

  /** Visitors: the whole Home page in one request. */
  @Get('home')
  page() {
    return this.service.page();
  }
}
