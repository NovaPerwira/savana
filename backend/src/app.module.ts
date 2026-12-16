import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { DatabaseModule } from './database/database.module.js';
import { AboutModule } from './modules/about/about.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BlogModule } from './modules/blog/blog.module.js';
import { ButtonsModule } from './modules/buttons/buttons.module.js';
import { HomeModule } from './modules/home/home.module.js';
import { MediaAssetsModule } from './modules/media-assets/media-assets.module.js';
import { NavigationModule } from './modules/navigation/navigation.module.js';
import { PromotionsModule } from './modules/promotions/promotions.module.js';
import { SalonModule } from './modules/salon/salon.module.js';
import { SectionsModule } from './modules/sections/sections.module.js';
import { SavanaInfoModule } from './modules/savana-info/savana-info.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { SeoModule } from './modules/seo/seo.module.js';
import { ServicesModule } from './modules/services/services.module.js';
import { SocialLinksModule } from './modules/social-links/social-links.module.js';
import { TrafficModule } from './modules/traffic/traffic.module.js';
import { UsersModule } from './modules/users/users.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    HomeModule,
    ServicesModule,
    PromotionsModule,
    SalonModule,
    AboutModule,
    BlogModule,
    NavigationModule,
    ButtonsModule,
    MediaAssetsModule,
    SocialLinksModule,
    SavanaInfoModule,
    SeoModule,
    SectionsModule,
    DashboardModule,
    TrafficModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
