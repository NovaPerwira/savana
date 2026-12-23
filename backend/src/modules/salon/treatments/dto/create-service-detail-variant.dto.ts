import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateServiceDetailVariantDto {
  @IsInt()
  service_detail_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  label?: string | null;

  // A number of minutes ("30") or free text ("30 Min", "1 hour"). A JSON number is accepted and stored as text.
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'number' ? String(value) : value))
  @IsString()
  @MaxLength(50)
  duration_label?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  duration_price: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  note?: string | null;

  @IsOptional()
  @IsInt()
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
