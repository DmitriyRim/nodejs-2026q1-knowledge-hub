import { Injectable, NotFoundException } from '@nestjs/common';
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

  findOne(id: string) {
    const article = this.articles.find((article) => article.id === id);

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }
}
