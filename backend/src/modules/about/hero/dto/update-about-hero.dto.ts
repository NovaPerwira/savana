import { PartialType } from '@nestjs/mapped-types';
import { CreateAboutHeroDto } from './create-about-hero.dto.js';

export class UpdateAboutHeroDto extends PartialType(CreateAboutHeroDto) {}
