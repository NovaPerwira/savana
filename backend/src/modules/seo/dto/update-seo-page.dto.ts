import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateSeoPageDto } from './create-seo-page.dto.js';

// A page's key is fixed once it exists: the website reads metadata by that key.
export class UpdateSeoPageDto extends PartialType(OmitType(CreateSeoPageDto, ['page_key'] as const)) {}
