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
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { CommentService } from './comment.service';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ApiQuery } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/auth/interfaces/role.enum';
import { Payload } from 'src/auth/interfaces/payload.interface';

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

  @Roles(Role.ADMIN, Role.EDITOR)
  @Post()
  async create(
    @Req() req: Request,
    @Body(new ValidatorPipe()) createCommentDto: CreateCommentDto,
  ) {
    const user = req['user'] as Payload;
    return await this.commentService.create(user, createCommentDto);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Req() req: Request,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const user = req['user'] as Payload;
    await this.commentService.delete(user, id);
  }
}
