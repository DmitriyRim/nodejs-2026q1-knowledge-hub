import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { User, UserRole } from './interfaces/user.interfaces';
import { CreateUserDto } from './dto/create-user.dto';
import { randomUUID } from 'node:crypto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { CommentService } from 'src/comment/comment.service';
import { ArticleService } from 'src/article/article.service';
import {
  paginate,
  PaginatedOption,
  PaginatedResponse,
} from 'src/utils/pagination';

@Injectable()
export class UserService {
  constructor(
    private articleService: ArticleService,
    private commentService: CommentService,
  ) {}
  private readonly users: User[] = [];

  findAll(options: PaginatedOption): User[] | PaginatedResponse<User> {
    if (options.limit && +options.limit > 0) {
      return paginate(
        options,
        this.users.map((user) => this.removePasswordFromBody(user)),
      );
    }
    return this.users.map((user) => this.removePasswordFromBody(user));
  }

  findOne(id: string) {
    const user = this.users.find((user) => user.id === id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.removePasswordFromBody(user);
  }

  create(dto: CreateUserDto) {
    const id = randomUUID();
    const time = Date.now();
    const user = {
      id,
      login: dto.login,
      password: dto.password,
      role: dto.role || UserRole.VIEWER,
      createdAt: time,
      updatedAt: time,
    };

    this.users.push(user);
    return this.removePasswordFromBody(user);
  }

  update(id: string, dto: UpdatePasswordDto) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new NotFoundException('User not found');
    }
    if (this.users[userIndex].password !== dto.oldPassword) {
      throw new ForbiddenException('oldPassword is wrong');
    }

    const updateUser: User = {
      ...this.users[userIndex],
      password: dto.newPassword,
      updatedAt: Date.now(),
    };

    this.users.splice(userIndex, 1, updateUser);

    return this.removePasswordFromBody(updateUser);
  }

  delete(id: string) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new NotFoundException('User not found');
    }

    this.articleService.deleteLinksById('authorId', id);
    this.commentService.removeComments('authorId', id);
    this.users.splice(userIndex, 1);
  }

  removePasswordFromBody(user: User) {
    const results = { ...user };

    delete results.password;
    return results;
  }
}
