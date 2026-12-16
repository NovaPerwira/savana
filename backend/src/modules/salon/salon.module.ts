import { Module } from '@nestjs/common';
import { SalonHeroController } from './hero/salon-hero.controller.js';
import { SalonHeroService } from './hero/salon-hero.service.js';
import { TreatmentMenuController } from './treatments/treatment-menu.controller.js';
import { TreatmentMenuService } from './treatments/treatment-menu.service.js';
import { ServiceDetailsController } from './treatments/service-details.controller.js';
import { ServiceDetailsService } from './treatments/service-details.service.js';
import { ServiceDetailVariantsController } from './treatments/service-detail-variants.controller.js';
import { ServiceDetailVariantsService } from './treatments/service-detail-variants.service.js';
import { SalonController } from './salon.controller.js';
import { SalonService } from './salon.service.js';

@Module({
  controllers: [SalonHeroController, TreatmentMenuController, ServiceDetailsController, ServiceDetailVariantsController, SalonController],
  providers: [SalonHeroService, TreatmentMenuService, ServiceDetailsService, ServiceDetailVariantsService, SalonService],
  exports: [SalonHeroService, TreatmentMenuService, ServiceDetailsService, ServiceDetailVariantsService, SalonService],
})
export class SalonModule {}
