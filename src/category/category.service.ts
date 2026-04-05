import { Injectable, NotFoundException } from '@nestjs/common';
import { Category } from './interfaces/category.interfaces';
import { CreateCategoryDto } from './dto/create-user.dto';
import { randomUUID } from 'node:crypto';
import { ArticleService } from 'src/article/article.service';
import { paginate, PaginatedOption } from 'src/utils/pagination';

@Injectable()
export class CategoryService {
  constructor(private articleService: ArticleService) {}
  private readonly categories: Category[] = [];

  findAll(options: PaginatedOption) {
    if (options.limit && +options.limit > 0) {
      return paginate(options, this.categories);
    }
    return this.categories;
  }

  findOne(id: string) {
    const category = this.categories.find((category) => category.id === id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  create(dto: CreateCategoryDto) {
    const id = randomUUID();
    const category = {
      id,
      ...dto,
    };

    this.categories.push(category);
    return category;
  }

  update(id: string, dto: CreateCategoryDto) {
    const categoryIndex = this.categories.findIndex((user) => user.id === id);

    if (categoryIndex === -1) {
      throw new NotFoundException('User not found');
    }

    const updateCategory: Category = {
      ...this.categories[categoryIndex],
      ...dto,
    };

    this.categories.splice(categoryIndex, 1, updateCategory);

    return updateCategory;
  }

  delete(id: string) {
    const categoryIndex = this.categories.findIndex(
      (category) => category.id === id,
    );

    if (categoryIndex === -1) {
      throw new NotFoundException('Category not found');
    }

    this.articleService.deleteLinksById('categoryId', id);
    this.categories.splice(categoryIndex, 1);
  }
}
