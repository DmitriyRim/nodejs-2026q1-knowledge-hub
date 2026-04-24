import { beforeEach, describe, test, vi, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthController } from '../../src/auth/auth.controller';
import { AuthService } from '../../src/auth/auth.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from '../../src/auth/dto/refresh-token.dto';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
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

vi.mock('bcrypt');

describe('AuthService', () => {
  let authController: AuthController;

  const mockJwtService = {
    signAsync: vi.fn(),
    verifyAsync: vi.fn(),
    decode: vi.fn(),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    authController = moduleRef.get(AuthController);
    vi.clearAllMocks();
  });

  describe('Auth services', () => {
    const authData = {
      login: 'test',
      password: 'pass',
    };

    const user = {
      id: 'id',
      login: 'test',
      role: 'admin',
    };

    test('Registration is successful', async () => {
      const authData = {
        login: 'test',
        password: 'pass',
      };

      prismaMock.user.create.mockResolvedValue(authData);

      const data = await authController.signup(authData);

      expect(data.login).toBe(authData.login);
      expect(data.password).toBeNullable();
    });

    test('Registration returns an error with incorrect data.', async () => {
      prismaMock.user.create.mockRejectedValue(new Error());

      await expect(authController.signup(authData)).rejects.toThrow(
        BadRequestException,
      );
    });

    test('Login and receive tokens', async () => {
      prismaMock.user.findUnique.mockResolvedValue(user);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const data = await authController.login(authData);
      expect(Object.keys(data)).toEqual(['accessToken', 'refreshToken']);
    });

    test('Authorization error', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(authController.login(authData)).rejects.toThrow(
        ForbiddenException,
      );
    });

    test('Error if there is no refreshToken', async () => {
      await expect(
        authController.refresh({} as RefreshTokenDto),
      ).rejects.toThrow(UnauthorizedException);
    });

    test('Updating tokens with the correct freshToken', async () => {
      const refreshToken = {
        refreshToken: 'testToken',
      } as RefreshTokenDto;

      mockJwtService.decode.mockReturnValue({
        userId: '1',
        login: 'test',
        role: 'admin',
      });

      const data = await authController.refresh(refreshToken);
      expect(Object.keys(data)).toEqual(['accessToken', 'refreshToken']);
    });

    test('Error with incorrect and corrupted freshToken', async () => {
      const refreshToken = {
        refreshToken: 'testToken',
      } as RefreshTokenDto;

      mockJwtService.verifyAsync.mockRejectedValue(new Error());

      await expect(authController.refresh(refreshToken)).rejects.toThrow(
        ForbiddenException,
      );
    });

    test('Checking password hashing', async () => {
      vi.mocked(bcrypt.genSalt).mockResolvedValue('salt' as never);
      prismaMock.user.create.mockResolvedValue(authData);

      await authController.signup(authData);

      expect(vi.mocked(bcrypt.hash)).toHaveBeenCalledWith('pass', 'salt');

      vi.mocked(bcrypt.hash).mockRejectedValue(new Error());
      await expect(authController.signup(authData)).rejects.toThrow(Error);
    });
  });
});
