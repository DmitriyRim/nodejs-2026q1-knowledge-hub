import { Injectable } from '@nestjs/common';
import { User } from './interfaces/user.interfaces';
import { CreateUserDto } from './dto/create-user.dto';
import { randomUUID } from 'node:crypto';
import { UpdatePasswordDto } from './dto/update-password.dto';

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

  update(id: string, dto: UpdatePasswordDto) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) return { statusCode: 404 };
    if (this.users[userIndex].password !== dto.oldPassword)
      return { statusCode: 403 };

    const updateUser: User = {
      ...this.users[userIndex],
      password: dto.newPassword,
    };

    this.users.splice(userIndex, 1, updateUser);

    return { statusCode: 200, data: updateUser };
  }
}
