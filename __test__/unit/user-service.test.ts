import { beforeEach, describe, test, vi, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import { UserService } from '../../src/user/user.service';
import { UserController } from '../../src/user/user.controller';
import { User } from '../../src/user/interfaces/user.interfaces';
import { PaginatedResponse } from '../../src/utils/pagination';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UpdatePasswordDto } from '../../src/user/dto/update-password.dto';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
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

describe('UserService', () => {
  let userController: UserController;
  // let userService: UserService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UserController],
      providers: [UserService],
    }).compile();

    userController = moduleRef.get(UserController);
    // userService = moduleRef.get(UserService);
  });

  describe('User services', () => {
    test('Get all users', async () => {
      const users = [
        { login: 'test', role: 'admin' },
        { login: 'test', role: 'viewer' },
      ];

      prismaMock.user.findMany.mockResolvedValue(users);
      const data = await userController.findAll('', '');
      expect(Array.isArray(data)).toBe(true);
    });

    test('Pagination on the page', async () => {
      const users = [
        { login: 'test', role: 'admin' },
        { login: 'test', role: 'viewer' },
      ];
      const limit = '1';
      const page = '2';

      prismaMock.user.findMany.mockResolvedValue(users);

      const data = (await userController.findAll(
        page,
        limit,
      )) as PaginatedResponse<User>;

      expect(data.limit).toBe(1);
      expect(data.page).toBe(2);
    });

    test('Getting one user by id', async () => {
      const user = { login: 'test', role: 'admin' };

      prismaMock.user.findUnique.mockResolvedValue(user);

      const data = await userController.findOne('');
      expect(data.login).toEqual(user.login);
    });

    test('Error when getting the user by id', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(userController.findOne('')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('Creating a user', async () => {
      const authData = { login: 'test', password: 'pass' };
      prismaMock.user.create.mockResolvedValue(authData);

      const { login, role } = await userController.create(authData);

      expect(login).toBe(authData.login);
      expect(role).toBe('viewer');
    });

    test('Error if there is already a user with this username.', async () => {
      const authData = { login: 'test', password: 'pass' };

      prismaMock.user.create.mockRejectedValue(new Error());

      await expect(userController.create(authData)).rejects.toThrow(
        ConflictException,
      );
    });

    test('Error if there are not enough permissions to update', async () => {
      const paylod = {
        user: {
          userId: 1,
          login: 'test',
          role: 'viewer',
        },
      } as any;

      await expect(
        userController.update(paylod, '2', {} as UpdatePasswordDto),
      ).rejects.toThrow(ForbiddenException);
    });

    test('Error if the user is not found', async () => {
      const paylod = {
        user: {
          userId: 2,
          login: 'test',
          role: 'admin',
        },
      } as any;

      prismaMock.user.findFirst.mockResolvedValue(null);

      await expect(
        userController.update(paylod, '2', {} as UpdatePasswordDto),
      ).rejects.toThrow(NotFoundException);
    });

    test('Error if passwords do not match', async () => {
      const data = { password: 'pass', oldPassword: 'oldPass' };
      const paylod = {
        user: {
          userId: 2,
          login: 'test',
          role: 'admin',
        },
      } as any;

      prismaMock.user.findFirst.mockResolvedValue({
        password: 'invalid password',
      });

      await expect(
        userController.update(
          paylod,
          '2',
          data as unknown as UpdatePasswordDto,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    test('Password change', async () => {
      const data = { password: 'pass', oldPassword: 'oldPass', role: 'viewer' };
      const user = { login: 'test', role: 'admin' };
      const paylod = {
        user: {
          userId: 2,
          login: 'test',
          role: 'admin',
        },
      } as any;

      prismaMock.user.findFirst.mockResolvedValue({ password: 'oldPass' });
      prismaMock.user.update.mockResolvedValue(user);

      const result = await userController.update(
        paylod,
        '2',
        data as unknown as UpdatePasswordDto,
      );

      expect(result.login).toBe(user.login);
    });

    test('The user was not found when deleting', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(userController.delete('')).rejects.toThrow(
        NotFoundException,
      );
    });

    test('The user was found when deleting', async () => {
      prismaMock.user.findUnique.mockResolvedValue({ login: 'test' });

      await userController.delete('');
      expect(prismaMock.user.delete).toHaveBeenCalled();
    });
  });
});
