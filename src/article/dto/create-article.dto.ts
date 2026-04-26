import {
  IsEnum,
  IsString,
  IsOptional,
  ValidateIf,
  IsArray,
  IsUUID,
} from 'class-validator';
import { ArticleStatus } from '../interfaces/article.interfaces';
import { ApiProperty } from '@nestjs/swagger';

export class CreateArticleDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty({ required: false, enum: ArticleStatus })
  @IsOptional()
  @IsEnum(ArticleStatus)
  status: ArticleStatus;

  @ApiProperty({
    required: false,
    format: 'uuid',
    example: '651e43bd-2a38-47c8-963d-fbec8fc80fd6',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsUUID('4')
  authorId: string | null;

  @ApiProperty({
    required: false,
    format: 'uuid',
    example: '651e43bd-2a38-47c8-963d-fbec8fc80fd6',
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @IsUUID('4')
  categoryId: string | null;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags: string[];
}
