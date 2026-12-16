import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SafeLink } from '../../../common/validators/safe-link.js';

export class CreateSocialLinkDto {
  @IsOptional()
  @IsInt()
  asset_icon?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @SafeLink()
  url: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  social_media: string;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}
