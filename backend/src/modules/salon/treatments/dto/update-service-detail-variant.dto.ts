import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceDetailVariantDto } from './create-service-detail-variant.dto.js';

export class UpdateServiceDetailVariantDto extends PartialType(CreateServiceDetailVariantDto) {}
