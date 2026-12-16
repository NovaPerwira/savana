import { PartialType } from '@nestjs/mapped-types';
import { CreateTreatmentMenuDto } from './create-treatment-menu.dto.js';

export class UpdateTreatmentMenuDto extends PartialType(CreateTreatmentMenuDto) {}
