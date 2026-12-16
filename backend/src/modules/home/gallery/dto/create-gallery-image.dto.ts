import { IsBoolean, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateGalleryImageDto {
  /** Always "home_gallery" for this photo strip; the CMS does not ask for it. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  section_id?: string;

  @IsInt()
  image_id: number;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
