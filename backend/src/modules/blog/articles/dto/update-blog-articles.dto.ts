import { PartialType } from '@nestjs/mapped-types';
import { CreateBlogArticlesDto } from './create-blog-articles.dto.js';

export class UpdateBlogArticlesDto extends PartialType(CreateBlogArticlesDto) {}
