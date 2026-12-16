import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateStripImageDto {
  @IsInt()
  image_id: number;

  /** CSS object-position for cropping, e.g. "50% 90%". */
  @IsOptional()
  @IsString()
  @MaxLength(40)
  object_position?: string | null;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateStripImageDto extends PartialType(CreateStripImageDto) {}

export class CreateTreeHotspotDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  /** Horizontal position on the illustration, 0 (left edge) to 100 (right edge). */
  @IsNumber()
  @Min(0)
  @Max(100)
  left_percent: number;

  /** Vertical position on the illustration, 0 (top) to 100 (bottom). */
  @IsNumber()
  @Min(0)
  @Max(100)
  top_percent: number;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateTreeHotspotDto extends PartialType(CreateTreeHotspotDto) {}
