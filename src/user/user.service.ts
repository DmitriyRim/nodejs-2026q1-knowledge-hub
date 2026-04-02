import { Injectable } from '@nestjs/common';
import { User } from './interfaces/user.interfaces';
import { CreateUserDto } from './dto/create-user.dto';
import { randomUUID } from 'node:crypto';

@Injectable()
export class UserService {
  private readonly users: User[] = [];

  findAll(): User[] {
    return this.users;
  }

  findOne(id: string) {
    return this.users.find((user) => user.id === id);
  }

  create(dto: CreateUserDto) {
    const id = randomUUID();
    const time = Date.now();
    const user = {
      id,
      login: dto.login,
      password: dto.password,
      role: dto.role,
      createdAt: time,
      updatedAt: time,
    };

    this.users.push(user);
  }
}
