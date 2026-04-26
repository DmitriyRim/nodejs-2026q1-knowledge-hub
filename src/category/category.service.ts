import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-user.dto';
import { paginate, PaginatedOption } from '../utils/pagination';
import { prisma } from '../../lib/prisma';

@Injectable()
export class CategoryService {
  async findAll(options: PaginatedOption) {
    const categories = await prisma.category.findMany();

    if (options.limit && +options.limit > 0) {
      return paginate(options, categories);
    }

    return categories;
  }

  async findOne(id: string) {
    const category = await prisma.category.findFirst({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const category = await prisma.category.create({
      data: { ...dto },
    });
    return category;
  }

  async update(id: string, dto: CreateCategoryDto) {
    try {
      const category = await prisma.category.update({
        where: { id },
        data: {
          ...dto,
        },
      });
      return category;
    } catch (error) {
      throw new NotFoundException('Category not found');
    }
  }

  async delete(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await prisma.category.delete({
      where: { id },
    });
  }
}
