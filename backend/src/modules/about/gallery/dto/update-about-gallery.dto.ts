import { PartialType } from '@nestjs/mapped-types';
import { CreateAboutGalleryDto } from './create-about-gallery.dto.js';

export class UpdateAboutGalleryDto extends PartialType(CreateAboutGalleryDto) {}
