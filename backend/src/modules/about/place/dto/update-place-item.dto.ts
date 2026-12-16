import { PartialType } from '@nestjs/mapped-types';
import { CreatePlaceItemDto } from './create-place-item.dto.js';

export class UpdatePlaceItemDto extends PartialType(CreatePlaceItemDto) {}
