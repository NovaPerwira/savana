import { PartialType } from '@nestjs/mapped-types';
import { CreateSectionPromoDto } from './create-section-promo.dto.js';

export class UpdateSectionPromoDto extends PartialType(CreateSectionPromoDto) {}
