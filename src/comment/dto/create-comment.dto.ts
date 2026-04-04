import { IsOptional, IsString, ValidateIf } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  content: string;

  @IsString()
  articleId: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  authorId: string | null;
}
