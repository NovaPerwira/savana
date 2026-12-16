import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateRatingScoreDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  stat_social_proof: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  rating_score: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating_stars?: number;
}
