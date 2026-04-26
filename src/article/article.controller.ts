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
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { ArticleService } from './article.service';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { CreateArticleDto } from './dto/create-article.dto';
import { ApiQuery } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/auth/interfaces/role.enum';
import { Payload } from 'src/auth/interfaces/payload.interface';

@Controller('article')
export class ArticleController {
  constructor(private articleService: ArticleService) {}

  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  @Get()
  async findAll(
    @Query('status') status: string,
    @Query('categoryId') categoryId: string,
    @Query('tag') tag: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
  ) {
    const filterOptions = {
      ...(status && { status }),
      ...(categoryId && { categoryId }),
      ...(tag && { tag }),
      ...(limit && { limit }),
      ...(page && { page }),
    };
    return await this.articleService.findAll(filterOptions);
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return await this.articleService.findOne(id);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Post()
  async create(
    @Req() req: Request,
    @Body(new ValidatorPipe()) createArticleDto: CreateArticleDto,
  ) {
    const user = req['user'] as Payload;
    return await this.articleService.create(user, createArticleDto);
  }

  @Roles(Role.ADMIN, Role.EDITOR)
  @Put(':id')
  async update(
    @Req() req: Request,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body(new ValidatorPipe()) updateArticleDto: CreateArticleDto,
  ) {
    const user = req['user'] as Payload;
    return await this.articleService.update(user, id, updateArticleDto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    await this.articleService.delete(id);
  }
}
