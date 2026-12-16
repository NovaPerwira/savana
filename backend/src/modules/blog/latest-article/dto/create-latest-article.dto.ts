import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateLatestArticleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  description: string;
}
