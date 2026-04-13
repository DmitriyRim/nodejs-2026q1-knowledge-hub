import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ApiQuery } from '@nestjs/swagger';

@Controller('comment')
export class CommentController {
  constructor(private commentService: CommentService) {}

  @Get()
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'articleId' })
  async findAll(
    @Query('articleId') articleId: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
  ) {
    return await this.commentService.findAll(articleId, { page, limit });
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return await this.commentService.findOne(id);
  }

  @Post()
  async create(@Body(new ValidatorPipe()) createCommentDto: CreateCommentDto) {
    return await this.commentService.create(createCommentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    await this.commentService.delete(id);
  }
}
