import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { paginate } from 'src/utils/pagination';
import { prisma } from 'lib/prisma';
import {
  Article as PrismaArticle,
  ArticleStatus,
} from '../../generated/prisma/client';

@Injectable()
export class ArticleService {
  async findAll(options: { [key: string]: string }) {
    const tag = options?.tag;
    let articles: PrismaArticle[];

    if (tag) {
      articles = await prisma.article.findMany({
        where: {
          tags: {
            some: {
              name: tag,
            },
          },
        },
      });
    } else {
      articles = await prisma.article.findMany();
    }

    const result = articles.map((article) => ({
      ...article,
      status: article.status.toLowerCase(),
    }));
    if (options.limit && +options.limit > 0) {
      return paginate(options, result);
    }

    return result;
  }

  async findOne(id: string) {
    const article = await prisma.article.findFirst({
      where: { id },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  async create(dto: CreateArticleDto) {
    const status = dto.status ?? ArticleStatus.DRAFT;
    const tags = dto.tags ?? [];
    const article = await prisma.article.create({
      data: {
        title: dto.title,
        content: dto.content,
        status: status.toUpperCase() as ArticleStatus,
        authorId: dto.authorId ?? null,
        categoryId: dto.categoryId ?? null,
        tags: {
          connectOrCreate: tags.map((item) => {
            return {
              where: { name: item },
              create: { name: item },
            };
          }),
        },
      },
    });

    return article;
  }

  async update(id: string, dto: CreateArticleDto) {
    try {
      const status = dto.status ?? ArticleStatus.DRAFT;
      const tags = dto.tags ?? [];
      const article = await prisma.article.update({
        where: { id },
        data: {
          title: dto.title,
          content: dto.content,
          status: status.toUpperCase() as ArticleStatus,
          authorId: dto.authorId ?? null,
          categoryId: dto.categoryId ?? null,
          tags: {
            connectOrCreate: tags.map((item) => {
              return {
                where: { name: item },
                create: { name: item },
              };
            }),
          },
        },
      });
      return article;
    } catch (error) {
      throw new NotFoundException('Article not found');
    }
  }

  async delete(id: string) {
    const article = await prisma.article.findUnique({
      where: { id },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    await prisma.article.delete({
      where: { id },
    });
  }
}
