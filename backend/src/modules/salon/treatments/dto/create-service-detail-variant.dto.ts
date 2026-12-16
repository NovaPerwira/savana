import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateServiceDetailVariantDto {
  @IsInt()
  service_detail_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  label?: string | null;

  @IsOptional()
  @IsInt()
  duration_label?: number | null;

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
