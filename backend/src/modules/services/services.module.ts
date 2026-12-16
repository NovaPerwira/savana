import { Module } from '@nestjs/common';
import { NeedsController } from './needs/needs.controller.js';
import { NeedsService } from './needs/needs.service.js';
import { CategoriesController } from './categories/categories.controller.js';
import { CategoriesService } from './categories/categories.service.js';
import { ServicesController } from './services.controller.js';
import { ServicesService } from './services.service.js';

@Module({
  controllers: [NeedsController, CategoriesController, ServicesController],
  providers: [NeedsService, CategoriesService, ServicesService],
  exports: [NeedsService, CategoriesService, ServicesService],
})
export class ServicesModule {}
