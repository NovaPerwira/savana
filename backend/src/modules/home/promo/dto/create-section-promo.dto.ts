import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSectionPromoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  marquee_text?: string | null;
}
