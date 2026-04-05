import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty({
    format: 'uuid',
    example: '651e43bd-2a38-47c8-963d-fbec8fc80fd6',
  })
  @IsString()
  @IsUUID('4')
  articleId: string;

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
}
