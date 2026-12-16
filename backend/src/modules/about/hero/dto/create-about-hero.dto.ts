import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAboutHeroDto {
  @IsOptional()
  @IsInt()
  asset_id?: number | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description: string;

  /** Label of the WhatsApp button under the About title. */
  @IsOptional()
  @IsString()
  @MaxLength(60)
  cta_label?: string;
}
