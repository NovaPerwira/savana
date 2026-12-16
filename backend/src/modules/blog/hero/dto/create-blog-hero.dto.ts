import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateBlogHeroDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description: string;

  /** Link back to the blog list on an article page. */
  @IsOptional()
  @IsString()
  @MaxLength(60)
  back_label?: string;
}
