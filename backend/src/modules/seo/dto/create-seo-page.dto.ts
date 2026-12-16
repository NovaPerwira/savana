import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateSeoPageDto {
  /** Which public page this is: `home`, `about`, `blog`, `salon-beauty`, `spa-treatments`, `family-kids`. */
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  @Matches(/^[a-z0-9-]+$/, { message: 'page_key may only contain lowercase letters, digits and dashes' })
  page_key: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(320)
  description: string;

  /** Optional media asset used when the page is shared. */
  @IsOptional()
  @IsInt()
  share_image_id?: number | null;
}
