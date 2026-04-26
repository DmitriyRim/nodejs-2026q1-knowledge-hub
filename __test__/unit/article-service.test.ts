import { beforeEach, describe, test, vi, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ArticleController } from '../../src/article/article.controller';
import { ArticleService } from '../../src/article/article.service';
import { PaginatedResponse } from '../../src/utils/pagination';
import { CreateArticleDto } from 'src/article/dto/create-article.dto';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    article: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

describe('ArticleService', () => {
  let articleController: ArticleController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ArticleController],
      providers: [ArticleService],
    }).compile();

    articleController = moduleRef.get(ArticleController);
  });

  describe('Article services', () => {
    const payload = {
      userId: 1,
      login: 'test',
    };

    const payloads = {
      viewer: {
        user: {
          ...payload,
          role: 'viewer',
        },
      },
      admin: {
        user: {
          ...payload,
          role: 'admin',
        },
      },
    };

    const article = {
      id: '1',
      title: 'test',
      content: '',
      status: 'draft',
      authorId: null,
      categoryId: null,
      tags: ['test'],
    };
    test('Get all article', async () => {
      const articles = [article];

      prismaMock.article.findMany.mockResolvedValue(articles);
      const data = await articleController.findAll('', '', '', '', '');
      expect(Array.isArray(data)).toBe(true);
    });

    test('Get all the articles that are being filtered', async () => {
      prismaMock.article.findMany.mockResolvedValue([]);
      const result = {
        include: {
          tags: true,
        },
        where: {
          categoryId: '1',
          status: 'DRAFT',
          tags: {
            some: {
              name: 'tag',
            },
          },
        },
      };

      await articleController.findAll(
        article.status,
        article.id,
        'tag',
        '',
        '',
      );
      expect(prismaMock.article.findMany).toHaveBeenCalledWith(result);
    });

    test('Get all articles with pagination', async () => {
      prismaMock.article.findMany.mockResolvedValue([{ status: 'draft' }]);

      const data = (await articleController.findAll(
        '',
        '',
        '',
        '',
        '1',
      )) as PaginatedResponse<any>;
      expect(data.page).toBe(1);
    });

    test('Get an article by id', async () => {
      prismaMock.article.findFirst.mockResolvedValue(article);
      const data = await articleController.findOne('1');

      expect(data.title).toBe(article.title);
    });

    test('Error when getting the article by id', async () => {
      prismaMock.article.findFirst.mockResolvedValue(null);

      await expect(articleController.findOne('1')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Creating a new article', async () => {
      const paylod = payloads.admin as any;
      prismaMock.article.create.mockResolvedValue(article);

      const data = await articleController.create(
        paylod,
        article as unknown as CreateArticleDto,
      );

      expect(data.title).toBe(article.title);
    });

    test('Returns an error if you do not have enough rights to create articles.', async () => {
      const paylod = payloads.viewer as any;
      prismaMock.article.create.mockResolvedValue(article);

      await expect(
        articleController.create(
          paylod,
          article as unknown as CreateArticleDto,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    test('Returns an error if you do not have enough rights to create articles.', async () => {
      const paylod = payloads.viewer as any;
      prismaMock.article.create.mockResolvedValue(article);

      await expect(
        articleController.create(
          paylod,
          article as unknown as CreateArticleDto,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    test('Returns an error if you do not have enough rights to update articles.', async () => {
      const paylod = payloads.viewer as any;
      prismaMock.article.findUnique.mockResolvedValue(article);

      await expect(
        articleController.update(
          paylod,
          '2',
          article as unknown as CreateArticleDto,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    test('Returns an error if the article does not exist.', async () => {
      const paylod = payloads.viewer as any;
      prismaMock.article.findUnique.mockResolvedValue(null);

      await expect(
        articleController.update(
          paylod,
          '2',
          {} as unknown as CreateArticleDto,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    test('Updating the article.', async () => {
      const paylod = payloads.admin as any;

      prismaMock.article.findUnique.mockResolvedValue(article);
      prismaMock.article.update.mockResolvedValue(article);
      const data = await articleController.update(
        paylod,
        '1',
        {} as unknown as CreateArticleDto,
      );
      expect(data.title).toBe(article.title);
    });

    test('Deleting an article.', async () => {
      prismaMock.article.findUnique.mockResolvedValue(article);

      await articleController.delete('1');
      expect(prismaMock.article.delete).toHaveBeenCalled();
    });

    test('Deleting an article will return an error if the article does not exist.', async () => {
      prismaMock.article.findUnique.mockResolvedValue(null);

      await expect(articleController.delete('1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
