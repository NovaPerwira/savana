import { PartialType } from '@nestjs/mapped-types';
import { CreateHomeHeroDto } from './create-home-hero.dto.js';

export class UpdateHomeHeroDto extends PartialType(CreateHomeHeroDto) {}
