import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { SafeLink } from '../../../common/validators/safe-link.js';

export class CreateButtonDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  default_label: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @SafeLink()
  url: string;

  @IsOptional()
  @IsBoolean()
  open_new_tab?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  icon?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;
}
