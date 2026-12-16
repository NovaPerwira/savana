import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateBlogArticlesDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;
}
