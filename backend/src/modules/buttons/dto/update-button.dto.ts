import { PartialType } from '@nestjs/mapped-types';
import { CreateButtonDto } from './create-button.dto.js';

export class UpdateButtonDto extends PartialType(CreateButtonDto) {}
