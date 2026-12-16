import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateMediaAssetDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  file_path: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  alt_text?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  tag?: string | null;

  @IsOptional()
  @IsBoolean()
  show_in_gallery?: boolean;
}
