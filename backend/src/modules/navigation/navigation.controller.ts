import { Controller, Get } from '@nestjs/common';
import { NavigationService } from './navigation.service.js';

@Controller()
export class NavigationController {
  constructor(private readonly service: NavigationService) {}

  /** Visitors: the navbar and its menu tree. */
  @Get('navigation')
  active() {
    return this.service.active();
  }
}
