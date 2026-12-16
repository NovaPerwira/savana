import { PartialType } from '@nestjs/mapped-types';
import { CreateSalonHeroDto } from './create-salon-hero.dto.js';

export class UpdateSalonHeroDto extends PartialType(CreateSalonHeroDto) {}
