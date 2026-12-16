import { PartialType } from '@nestjs/mapped-types';
import { CreateSavanaInfoDto } from './create-savana-info.dto.js';

export class UpdateSavanaInfoDto extends PartialType(CreateSavanaInfoDto) {}
