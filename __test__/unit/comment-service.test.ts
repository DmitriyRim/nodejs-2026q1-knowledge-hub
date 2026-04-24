import { beforeEach, describe, test, vi, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import {
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PaginatedResponse } from '../../src/utils/pagination';
import { CommentController } from '../../src/comment/comment.controller';
import { CommentService } from '../../src/comment/comment.service';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    comment: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    article: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

describe('CommentService', () => {
  let commentController: CommentController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [CommentController],
      providers: [CommentService],
    }).compile();

    commentController = moduleRef.get(CommentController);
  });

  describe('Comment services', () => {
    const comment = {
      id: '1',
      content: 'test content',
      articleId: 'articleId',
      authorId: null,
    };

    test('Get all comments', async () => {
      const articles = [comment];

      prismaMock.comment.findMany.mockResolvedValue(articles);
      const data = await commentController.findAll('', '', '');
      expect(Array.isArray(data)).toBe(true);
    });

    test('Get all comments', async () => {
      const comments = [comment];

      prismaMock.comment.findMany.mockResolvedValue(comments);
      const data = await commentController.findAll('', '', '');
      expect(Array.isArray(data)).toBe(true);
    });

    test('Get all comments with pagination', async () => {
      const comments = [comment];
      const page = '1';
      const limit = '1';

      prismaMock.comment.findMany.mockResolvedValue(comments);
      const data = (await commentController.findAll(
        '',
        page,
        limit,
      )) as PaginatedResponse<any>;
      expect(data.page).toBe(+page);
      expect(data.limit).toBe(+limit);
    });

    test('Getting a comment by id', async () => {
      prismaMock.comment.findFirst.mockResolvedValue(comment);

      const data = await commentController.findOne('');

      expect(data.content).toBe('test content');
    });

    test('Getting an error if there is no comment', async () => {
      prismaMock.comment.findFirst.mockResolvedValue(null);

      await expect(commentController.findOne('')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Creating a comment', async () => {
      prismaMock.article.findUnique.mockResolvedValue({});
      prismaMock.comment.create.mockResolvedValue(comment);

      const data = await commentController.create({} as any, comment);
      expect(data.content).toBe(comment.content);
    });

    test("Error when creating a comment if the author's id is incorrect", async () => {
      prismaMock.article.findUnique.mockResolvedValue(null);

      await expect(
        commentController.create({} as any, comment),
      ).rejects.toThrow(UnprocessableEntityException);
    });

    test('Delete a comment', async () => {
      const payload = {
        user: {
          role: 'admin',
          userId: '1',
        },
      };
      prismaMock.comment.findUnique.mockResolvedValue(comment);

      await commentController.delete(payload as any, 'id');
      expect(prismaMock.comment.delete).toHaveBeenCalled();
    });

    test('Error when deleting a comment if the id is incorrect', async () => {
      prismaMock.comment.findUnique.mockResolvedValue(null);

      await expect(commentController.delete({} as any, 'id')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Error when deleting a comment if the id is incorrect', async () => {
      const payload = {
        user: {
          role: 'viewer',
          userId: '1',
        },
      };
      prismaMock.comment.findUnique.mockResolvedValue(comment);

      await expect(
        commentController.delete(payload as any, 'id'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
