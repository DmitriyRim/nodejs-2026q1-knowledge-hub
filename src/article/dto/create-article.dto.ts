import {
  IsEnum,
  IsString,
  IsOptional,
  ValidateIf,
  IsArray,
} from 'class-validator';
import { ArticleStatus } from '../interfaces/article.interfaces';

export class CreateArticleDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(ArticleStatus)
  status: ArticleStatus;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  authorId: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  categoryId: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags: string[];
}
