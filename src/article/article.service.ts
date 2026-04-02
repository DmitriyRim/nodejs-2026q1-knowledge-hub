import { Injectable } from '@nestjs/common';
import { Article } from './interfaces/article.interfaces';

@Injectable()
export class ArticleService {
  private readonly articles: Article[] = [];

  findAll(options: { [key: string]: string }): Article[] {
    return [...this.articles].filter((article) => {
      return Object.entries(options).every(
        ([key, value]) => article[key] === value,
      );
    });
  }
}
