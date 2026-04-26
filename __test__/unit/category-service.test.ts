import { beforeEach, describe, test, vi, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PaginatedResponse } from '../../src/utils/pagination';
import { CategoryController } from '../../src/category/category.controller';
import { CategoryService } from '../../src/category/category.service';
import { Category } from '../../src/category/interfaces/category.interfaces';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    category: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

describe('CategoryService', () => {
  let categoryController: CategoryController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [CategoryService],
    }).compile();

    categoryController = moduleRef.get(CategoryController);
  });

  describe('Category services', () => {
    const category = {
      id: '1',
      name: 'test',
      description: 'test description',
    };

    test('Get all categories', async () => {
      const categories = [];

      prismaMock.category.findMany.mockResolvedValue(categories);
      const data = await categoryController.findAll('', '');
      expect(Array.isArray(data)).toBe(true);
    });

    test('Get all categories with page and limit', async () => {
      const categories = [];
      const page = '1';
      const limit = '1';

      prismaMock.category.findMany.mockResolvedValue(categories);
      const data = (await categoryController.findAll(
        page,
        limit,
      )) as PaginatedResponse<Category>;
      expect(data.page).toBe(+page);
      expect(data.limit).toBe(+limit);
    });

    test('Get a category by id', async () => {
      prismaMock.category.findFirst.mockResolvedValue(category);
      const data = await categoryController.findOne('');
      expect(data.name).toBe(category.name);
    });

    test('Get an error if the category does not exist', async () => {
      prismaMock.category.findFirst.mockResolvedValue(null);

      await expect(categoryController.findOne('')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Create category', async () => {
      await categoryController.create(category);

      expect(prismaMock.category.create).toHaveBeenCalledWith({
        data: category,
      });
    });

    test('Create category', async () => {
      await categoryController.create(category);

      expect(prismaMock.category.create).toHaveBeenCalledWith({
        data: category,
      });
    });

    test('Update category', async () => {
      prismaMock.category.update.mockResolvedValue(category);
      const data = await categoryController.update('id', category);

      expect(data.name).toBe(category.name);
    });

    test('Error when updating if the category does not exist', async () => {
      prismaMock.category.update.mockRejectedValue(new Error());

      expect(categoryController.update('id', category)).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Deleting a category', async () => {
      prismaMock.category.findUnique.mockResolvedValue(category);

      await categoryController.delete('id');
      expect(prismaMock.category.delete).toHaveBeenCalled();
    });

    test('Error when deleting if no category is found', async () => {
      prismaMock.category.findUnique.mockResolvedValue(null);

      await expect(categoryController.delete('id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
