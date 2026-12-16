import { PartialType } from '@nestjs/mapped-types';
import { CreatePhilosophyDto } from './create-philosophy.dto.js';

export class UpdatePhilosophyDto extends PartialType(CreatePhilosophyDto) {}
