import { PartialType } from '@nestjs/mapped-types';
import { CreateRatingScoreDto } from './create-rating-score.dto.js';

export class UpdateRatingScoreDto extends PartialType(CreateRatingScoreDto) {}
