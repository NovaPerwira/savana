import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SafeLink } from '../../../common/validators/safe-link.js';

export class CreatePromotionDto {
  @IsOptional()
  @IsInt()
  primary_button_id?: number | null;

  @IsOptional()
  @IsInt()
  asset_img?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @SafeLink()
  file_promo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  badge_text?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  sub_title?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  highlight_text?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_primary?: boolean;
}
