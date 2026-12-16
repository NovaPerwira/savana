import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateNavbarDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsInt()
  logo_image_id?: number | null;

  @IsOptional()
  @IsInt()
  cta_button_id?: number | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
