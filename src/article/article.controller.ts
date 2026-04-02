import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { Article } from './interfaces/article.interfaces';
import { ArticleService } from './article.service';

@Controller('article')
export class ArticleController {
  constructor(private articleService: ArticleService) {}

  @Get()
  async findAll(
    @Query('status') status: string,
    @Query('categoryId') categoryId: string,
    @Query('tag') tag: string,
  ): Promise<Article[]> {
    const filterOptions = {
      ...(status && { status }),
      ...(categoryId && { categoryId }),
      ...(tag && { tag }),
    };
    return this.articleService.findAll(filterOptions);
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.articleService.findOne(id);
  }
}
