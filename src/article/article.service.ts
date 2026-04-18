import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { paginate } from 'src/utils/pagination';
import { prisma } from 'lib/prisma';
import { ArticleStatus } from '../../generated/prisma/client';

@Injectable()
export class ArticleService {
  async findAll(options: { [key: string]: string }) {
    const { status, categoryId, tag } = options;
    const where: any = {};

    if (status) {
      const statusUpper = status.toUpperCase();
      where.status = statusUpper;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (tag) {
      where.tags = {
        some: {
          name: tag,
        },
      };
    }

    const articles = await prisma.article.findMany({
      where,
      include: { tags: true },
    });
    const result = articles.map((article) => this.getArticle(article));
    if (options.limit && +options.limit > 0) {
      return paginate(options, result);
    }

    return result;
  }

  async findOne(id: string) {
    const article = await prisma.article.findFirst({
      where: { id },
      include: { tags: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return this.getArticle(article);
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
      include: { tags: true },
    });

    return this.getArticle(article);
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
        include: { tags: true },
      });
      return this.getArticle(article);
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

  getArticle(data) {
    return {
      ...data,
      status: data.status.toLowerCase(),
      tags: (data.tags ?? []).map((t) => t.name),
      createdAt: new Date(data.createdAt).getTime(),
      updatedAt: new Date(data.updatedAt).getTime(),
    };
  }
}
