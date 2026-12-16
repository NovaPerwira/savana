import { PartialType } from '@nestjs/mapped-types';
import { CreateHomeCtaDto } from './create-home-cta.dto.js';

export class UpdateHomeCtaDto extends PartialType(CreateHomeCtaDto) {}
