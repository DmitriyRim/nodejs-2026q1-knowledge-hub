import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CommentService } from './comment.service';
import { Comment } from './interfaces/comment.interfaces';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comment')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Get()
  async findAll(@Query('articleId') articleId: string): Promise<Comment[]> {
    return this.commentService.findAll(articleId);
  }

  @Post()
  async create(@Body(new ValidatorPipe()) createCommentDto: CreateCommentDto) {
    return this.commentService.create(createCommentDto);
  }
}
