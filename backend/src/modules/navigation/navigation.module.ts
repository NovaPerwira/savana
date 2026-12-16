import { Module } from '@nestjs/common';
import { NavbarsController } from './navbars/navbars.controller.js';
import { NavbarsService } from './navbars/navbars.service.js';
import { NavigationItemsController } from './items/navigation-items.controller.js';
import { NavigationItemsService } from './items/navigation-items.service.js';
import { NavigationController } from './navigation.controller.js';
import { NavigationService } from './navigation.service.js';

@Module({
  controllers: [NavbarsController, NavigationItemsController, NavigationController],
  providers: [NavbarsService, NavigationItemsService, NavigationService],
  exports: [NavbarsService, NavigationItemsService, NavigationService],
})
export class NavigationModule {}
