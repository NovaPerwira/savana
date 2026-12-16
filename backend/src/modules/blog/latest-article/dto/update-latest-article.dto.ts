import { PartialType } from '@nestjs/mapped-types';
import { CreateLatestArticleDto } from './create-latest-article.dto.js';

export class UpdateLatestArticleDto extends PartialType(CreateLatestArticleDto) {}
