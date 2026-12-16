import { PartialType } from '@nestjs/mapped-types';
import { CreateSectionServicesDto } from './create-section-services.dto.js';

export class UpdateSectionServicesDto extends PartialType(CreateSectionServicesDto) {}
