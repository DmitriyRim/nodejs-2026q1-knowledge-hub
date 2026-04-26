import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { paginate } from '../utils/pagination';
import { prisma } from '../../lib/prisma';
import { ArticleStatus } from '@prisma/client';
import { Payload } from '../auth/interfaces/payload.interface';
import { Role } from '../auth/interfaces/role.enum';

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

  async create(user: Payload, dto: CreateArticleDto) {
    if (user.userId !== dto.authorId && user.role !== Role.ADMIN) {
      throw new ForbiddenException('You can only edit your own articles');
    }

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

  async update(user: Payload, id: string, dto: CreateArticleDto) {
    const existing = await prisma.article.findUnique({ where: { id } });

    if (!existing) {
      throw new NotFoundException('Article not found');
    }

    if (user.role !== Role.ADMIN && existing.authorId !== user.userId) {
      throw new ForbiddenException('You can only edit your own articles');
    }

    try {
      const status = dto.status ?? existing.status;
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
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      )
        throw error;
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
