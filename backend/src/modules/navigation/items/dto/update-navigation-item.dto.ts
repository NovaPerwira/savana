import { PartialType } from '@nestjs/mapped-types';
import { CreateNavigationItemDto } from './create-navigation-item.dto.js';

export class UpdateNavigationItemDto extends PartialType(CreateNavigationItemDto) {}
