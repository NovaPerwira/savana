import { PartialType } from '@nestjs/mapped-types';
import { CreateHighlightItemDto } from './create-highlight-item.dto.js';

export class UpdateHighlightItemDto extends PartialType(CreateHighlightItemDto) {}
