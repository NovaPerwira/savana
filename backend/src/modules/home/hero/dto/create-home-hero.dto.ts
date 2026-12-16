import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHomeHeroDto {
  @IsInt()
  background_image_id: number;

  @IsOptional()
  @IsInt()
  primary_button_id?: number | null;

  @IsOptional()
  @IsInt()
  secondary_button_id?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title_top: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title_highlight: string;

  @IsString()
  description: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  badge_title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  badge_subtitle: string;

  /** Small photo on the promo card under the hero. */
  @IsOptional()
  @IsInt()
  badge_image_id?: number | null;

  /** Big "#1" in the review line under the hero. */
  @IsOptional()
  @IsString()
  @MaxLength(20)
  review_rank?: string;

  /** "Most Reviewed Spa & Salon" in the review line under the hero. */
  @IsOptional()
  @IsString()
  @MaxLength(150)
  review_title?: string;

  /** "in Nusa Lembongan" under the review line. */
  @IsOptional()
  @IsString()
  @MaxLength(150)
  review_subtitle?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
