import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Article, ArticleStatus } from './interfaces/article.interfaces';
import { CreateArticleDto } from './dto/create-article.dto';
import { randomUUID } from 'node:crypto';
import { CommentService } from 'src/comment/comment.service';
import { paginate, PaginatedResponse } from 'src/utils/pagination';

@Injectable()
export class ArticleService {
  constructor(
    @Inject(forwardRef(() => CommentService))
    private commentService: CommentService,
  ) {}
  private readonly articles: Article[] = [];

  findAll(options: {
    [key: string]: string;
  }): Article[] | PaginatedResponse<Article> {
    const articles = [...this.articles].filter((article) => {
      return Object.entries(options).every(([key, value]) => {
        if (key === 'tag') {
          return article.tags.includes(value);
        }
        return article[key] === value;
      });
    });

    if (options.limit && +options.limit > 0) {
      return paginate(options, articles);
    }

    return articles;
  }

  findOne(id: string) {
    const article = this.articles.find((article) => article.id === id);

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  create(dto: CreateArticleDto) {
    const id = randomUUID();
    const time = Date.now();
    const article = {
      id,
      title: dto.title,
      content: dto.content,
      status: dto.status ?? ArticleStatus.DRAFT,
      authorId: dto.authorId ?? null,
      categoryId: dto.categoryId ?? null,
      tags: dto.tags ?? [],
      createdAt: time,
      updatedAt: time,
    };

    this.articles.push(article);
    return article;
  }

  update(id: string, dto: CreateArticleDto) {
    const articleIndex = this.articles.findIndex(
      (article) => article.id === id,
    );

    if (articleIndex === -1) {
      throw new NotFoundException('Article not found');
    }

    const updateArticle: Article = {
      ...this.articles[articleIndex],
      ...dto,
      updatedAt: Date.now(),
    };

    this.articles.splice(articleIndex, 1, updateArticle);

    return updateArticle;
  }

  delete(id: string) {
    const articleIndex = this.articles.findIndex(
      (article) => article.id === id,
    );

    if (articleIndex === -1) {
      throw new NotFoundException('Article not found');
    }

    this.commentService.removeComments('articleId', id);
    this.articles.splice(articleIndex, 1);
  }

  hasArticle(id: string): boolean {
    const article = this.articles.find((article) => article.id === id);

    return article ? true : false;
  }

  deleteLinksById(key: 'authorId' | 'categoryId', id: string) {
    this.articles.forEach((article, index) => {
      if (article[key] === id) {
        this.articles[index][key] = null;
      }
    });
  }
}
