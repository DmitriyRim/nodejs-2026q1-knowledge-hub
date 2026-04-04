import { IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  content: string;

  @IsString()
  @IsUUID('4')
  articleId: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsUUID('4')
  authorId: string | null;
}
