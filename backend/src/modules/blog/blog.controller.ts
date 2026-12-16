import { Controller, Get } from '@nestjs/common';
import { BlogService } from './blog.service.js';

@Controller()
export class BlogController {
  constructor(private readonly service: BlogService) {}

  /** Visitors: the whole Blog page in one request. */
  @Get('blog')
  page() {
    return this.service.page();
  }
}
