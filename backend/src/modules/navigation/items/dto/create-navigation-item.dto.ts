import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SafeLink } from '../../../../common/validators/safe-link.js';

export class CreateNavigationItemDto {
  @IsInt()
  navbar_id: number;

  @IsOptional()
  @IsInt()
  parent_id?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  footer_label?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @SafeLink()
  url: string;

  @IsOptional()
  @IsBoolean()
  has_dropdown?: boolean;

  @IsOptional()
  @IsBoolean()
  open_in_new_tab?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
