import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTreatmentMenuDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  /** Shown in a category that has no treatments yet. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  empty_note?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  empty_link_label?: string;
}
