import { PartialType } from '@nestjs/mapped-types';
import { CreateBlogHeroDto } from './create-blog-hero.dto.js';

export class UpdateBlogHeroDto extends PartialType(CreateBlogHeroDto) {}
