import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SafeLink } from '../../../common/validators/safe-link.js';

export class CreateServiceDto {
  /** Grouping kept for the data model; the website does not show it, so the CMS no longer asks for it. */
  @IsOptional()
  @IsInt()
  category_id?: number | null;

  @IsOptional()
  @IsInt()
  need_id?: number | null;

  @IsOptional()
  @IsInt()
  icon?: number | null;

  @IsOptional()
  @IsInt()
  asset_img?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  @SafeLink()
  target_url?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}
