import { Controller, Get, Query } from '@nestjs/common';
import { CommentService } from './comment.service';
import { Comment } from './interfaces/comment.interfaces';

@Controller('comment')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Get()
  async findAll(@Query('articleId') articleId: string): Promise<Comment[]> {
    return this.commentService.findAll(articleId);
  }
}
