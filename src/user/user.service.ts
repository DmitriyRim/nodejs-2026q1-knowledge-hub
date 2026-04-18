import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { User, UserRole } from './interfaces/user.interfaces';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import {
  paginate,
  PaginatedOption,
  PaginatedResponse,
} from 'src/utils/pagination';
import { prisma } from 'lib/prisma';
import { UserRole as Role } from '../../generated/prisma/client';

@Injectable()
export class UserService {
  async findAll(
    options: PaginatedOption,
  ): Promise<User[] | PaginatedResponse<User>> {
    const users = await prisma.user.findMany();

    if (options.limit && +options.limit > 0) {
      return paginate(
        options,
        users.map((user) =>
          this.removePasswordFromBody({
            ...user,
            role: user.role.toLowerCase(),
          }),
        ),
      );
    }
    return users.map((user) =>
      this.removePasswordFromBody({ ...user, role: user.role.toLowerCase() }),
    );
  }

  async findOne(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.removePasswordFromBody({
      ...user,
      role: user.role.toLowerCase(),
    });
  }

  async create(dto: CreateUserDto) {
    try {
      const role = dto.role || UserRole.VIEWER;
      const user = await prisma.user.create({
        data: {
          login: dto.login,
          password: dto.password,
          role: role.toUpperCase() as Role,
        },
      });
      return this.removePasswordFromBody({
        ...user,
        role: role.toLowerCase(),
      });
    } catch (error) {
      throw new ConflictException('Login already exists');
    }
  }

  async update(id: string, dto: UpdatePasswordDto) {
    const user = await prisma.user.findFirst({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (user.password !== dto.oldPassword) {
      throw new ForbiddenException('oldPassword is wrong');
    }

    const updateUser = await prisma.user.update({
      where: { id },
      data: {
        password: dto.newPassword,
      },
    });

    return this.removePasswordFromBody({
      ...updateUser,
      role: updateUser.role.toLowerCase(),
    });
  }

  async delete(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await prisma.user.delete({
      where: { id },
    });
  }

  removePasswordFromBody(user) {
    const results = { ...user };
    delete results.password;
    results.createdAt = new Date(results.createdAt).getTime();
    results.updatedAt = new Date(results.updatedAt).getTime();
    return results;
  }
}
