import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHomeCtaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsOptional()
  selected_img?: unknown;

  @IsOptional()
  @IsInt()
  primary_button_id?: number | null;

  @IsOptional()
  @IsInt()
  secondary_button_id?: number | null;
}
