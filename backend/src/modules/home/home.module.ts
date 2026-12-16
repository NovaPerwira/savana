import { Module } from '@nestjs/common';
import { HeroController } from './hero/hero.controller.js';
import { HeroService } from './hero/hero.service.js';
import { ServicesController } from './services/services.controller.js';
import { HomeServicesService } from './services/home-services.service.js';
import { HomePromoController } from './promo/home-promo.controller.js';
import { HomePromoService } from './promo/home-promo.service.js';
import { HomeCtaController } from './call-to-action/home-cta.controller.js';
import { HomeCtaService } from './call-to-action/home-cta.service.js';
import { HomeGalleryController } from './gallery/home-gallery.controller.js';
import { HomeGalleryService } from './gallery/home-gallery.service.js';
import { HomeController } from './home.controller.js';
import { HomeService } from './home.service.js';

@Module({
  controllers: [HeroController, ServicesController, HomePromoController, HomeCtaController, HomeGalleryController, HomeController],
  providers: [HeroService, HomeServicesService, HomePromoService, HomeCtaService, HomeGalleryService, HomeService],
  exports: [HeroService, HomeServicesService, HomePromoService, HomeCtaService, HomeGalleryService, HomeService],
})
export class HomeModule {}
