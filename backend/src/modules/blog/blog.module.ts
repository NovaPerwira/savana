import { Module } from '@nestjs/common';
import { BlogHeroController } from './hero/blog-hero.controller.js';
import { BlogHeroService } from './hero/blog-hero.service.js';
import { LatestArticleController } from './latest-article/latest-article.controller.js';
import { LatestArticleService } from './latest-article/latest-article.service.js';
import { BlogArticlesController } from './articles/blog-articles.controller.js';
import { BlogArticlesService } from './articles/blog-articles.service.js';
import { ArticlesController } from './articles/articles.controller.js';
import { ArticlesService } from './articles/articles.service.js';
import { BlogController } from './blog.controller.js';
import { BlogService } from './blog.service.js';

@Module({
  controllers: [BlogHeroController, LatestArticleController, BlogArticlesController, ArticlesController, BlogController],
  providers: [BlogHeroService, LatestArticleService, BlogArticlesService, ArticlesService, BlogService],
  exports: [BlogHeroService, LatestArticleService, BlogArticlesService, ArticlesService, BlogService],
})
export class BlogModule {}
