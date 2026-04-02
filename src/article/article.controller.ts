import { Controller, Get, Query } from '@nestjs/common';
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
}
