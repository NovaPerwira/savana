import { Module } from '@nestjs/common';
import { AboutHeroController } from './hero/about-hero.controller.js';
import { AboutHeroService } from './hero/about-hero.service.js';
import { RatingScoreController } from './rating/rating-score.controller.js';
import { RatingScoreService } from './rating/rating-score.service.js';
import { PhilosophiesController } from './philosophies/philosophies.controller.js';
import { PhilosophiesService } from './philosophies/philosophies.service.js';
import { HighlightsController } from './highlights/highlights.controller.js';
import { HighlightsService } from './highlights/highlights.service.js';
import { HighlightItemsController } from './highlights/highlight-items.controller.js';
import { HighlightItemsService } from './highlights/highlight-items.service.js';
import { TeamController } from './team/team.controller.js';
import { TeamService } from './team/team.service.js';
import { TeamMembersController } from './team/team-members.controller.js';
import { TeamMembersService } from './team/team-members.service.js';
import { PlaceController } from './place/place.controller.js';
import { PlaceService } from './place/place.service.js';
import { PlaceItemsController } from './place/place-items.controller.js';
import { PlaceItemsService } from './place/place-items.service.js';
import { AboutGalleryController } from './gallery/about-gallery.controller.js';
import { AboutGalleryService } from './gallery/about-gallery.service.js';
import { AboutController } from './about.controller.js';
import { StripImagesController } from './extras/strip-images.controller.js';
import { StripImagesService } from './extras/strip-images.service.js';
import { TreeHotspotsController } from './extras/tree-hotspots.controller.js';
import { TreeHotspotsService } from './extras/tree-hotspots.service.js';
import { AboutService } from './about.service.js';

@Module({
  controllers: [AboutHeroController, RatingScoreController, PhilosophiesController, HighlightsController, HighlightItemsController, TeamController, TeamMembersController, PlaceController, PlaceItemsController, AboutGalleryController, AboutController, StripImagesController, TreeHotspotsController],
  providers: [AboutHeroService, RatingScoreService, PhilosophiesService, HighlightsService, HighlightItemsService, TeamService, TeamMembersService, PlaceService, PlaceItemsService, AboutGalleryService, AboutService, StripImagesService, TreeHotspotsService],
  exports: [AboutHeroService, RatingScoreService, PhilosophiesService, HighlightsService, HighlightItemsService, TeamService, TeamMembersService, PlaceService, PlaceItemsService, AboutGalleryService, AboutService, StripImagesService, TreeHotspotsService],
})
export class AboutModule {}
