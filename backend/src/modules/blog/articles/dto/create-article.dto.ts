import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateArticleDto {
  @IsOptional()
  @IsInt()
  thumbnail_image_id?: number | null;

  /** Describes the cover photo for screen readers and image search. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  thumbnail_alt?: string | null;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @IsString()
  excerpt: string;

  /** Left empty, the slug is made from the title. It is locked once the article has been published. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  slug?: string;

  /** Plain-text copy of the story. Written by the API from `blocks` when the story builder is used. */
  @IsOptional()
  @IsString()
  content?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  author_name?: string | null;

  /** Empty = calculated from the story. */
  @IsOptional()
  @IsInt()
  reading_time_min?: number | null;

  @IsOptional()
  @IsString()
  @IsIn(['draft', 'published', 'archived'])
  @MaxLength(30)
  status?: string;

  @IsOptional()
  @IsDateString()
  published_at?: string | null;

  /** Featured article: shown first on the blog page (the newest one when none is featured). */
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  /** Story builder blocks (see article-blocks.ts). Cleaned by the API before saving. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  blocks?: unknown[] | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  categories?: string[] | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  tags?: string[] | null;

  @IsOptional()
  @IsString()
  @MaxLength(70)
  meta_title?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(170)
  meta_description?: string | null;

  /** Only used by the SEO checklist in the CMS; never shown to visitors. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  focus_keyword?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(/^https?:\/\//i, { message: 'canonical_url must start with http:// or https://' })
  canonical_url?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  social_title?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  social_description?: string | null;

  @IsOptional()
  @IsInt()
  social_image_id?: number | null;

  @IsOptional()
  @IsBoolean()
  robots_index?: boolean;

  @IsOptional()
  @IsBoolean()
  robots_follow?: boolean;
}
