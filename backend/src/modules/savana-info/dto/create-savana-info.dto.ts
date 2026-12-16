import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateSavanaInfoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  address: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  time_open: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  time_close: string;

  /** Footer labels. */
  @IsOptional()
  @IsString()
  @MaxLength(60)
  hours_label?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  menu_title?: string;

  /** Map picture shown in the footer. */
  @IsOptional()
  @IsInt()
  map_image_id?: number | null;
}
