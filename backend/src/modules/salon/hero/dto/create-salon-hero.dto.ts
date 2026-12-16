import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSalonHeroDto {
  @IsInt()
  service_id: number;

  @IsOptional()
  @IsInt()
  background_image?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  page_slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  highlight_label?: string | null;
}
