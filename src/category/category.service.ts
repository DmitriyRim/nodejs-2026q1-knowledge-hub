import { Injectable, NotFoundException } from '@nestjs/common';
import { Category } from './interfaces/category.interfaces';

@Injectable()
export class CategoryService {
  private readonly categories: Category[] = [];

  findAll() {
    return this.categories;
  }

  findOne(id: string) {
    const category = this.categories.find((category) => category.id === id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }
}
