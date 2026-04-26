import { beforeEach, describe, test, vi, expect } from 'vitest';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '../../src/auth/auth.guard';
import { IS_PUBLIC_KEY } from '../../src/auth/decorators/public.decorator';

const makeContext = (authHeader?: string): ExecutionContext => {
  const request = {
    headers: { authorization: authHeader },
  };

  return {
    getHandler: vi.fn(),
    getClass: vi.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
};

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let jwtService: { verifyAsync: ReturnType<typeof vi.fn> };
  let reflector: { getAllAndOverride: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    jwtService = { verifyAsync: vi.fn() };
    reflector = { getAllAndOverride: vi.fn() };
    guard = new AuthGuard(
      jwtService as unknown as JwtService,
      reflector as unknown as Reflector,
    );
  });

  describe('Public routes', () => {
    test('returns true when route is marked as public', async () => {
      reflector.getAllAndOverride.mockReturnValue(true);
      const ctx = makeContext();

      const result = await guard.canActivate(ctx);

      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith(IS_PUBLIC_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]);
    });
  });

  describe('Protected routes', () => {
    beforeEach(() => {
      reflector.getAllAndOverride.mockReturnValue(false);
    });

    test('throws UnauthorizedException when no Authorization header is present', async () => {
      const ctx = makeContext(undefined);

      await expect(guard.canActivate(ctx)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    test('throws UnauthorizedException when Authorization header is not Bearer', async () => {
      const ctx = makeContext('Basic some-token');

      await expect(guard.canActivate(ctx)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    test('throws UnauthorizedException when token is missing after Bearer', async () => {
      const ctx = makeContext('Bearer ');

      jwtService.verifyAsync.mockRejectedValue(new Error('invalid token'));

      await expect(guard.canActivate(ctx)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    test('throws UnauthorizedException when JWT verification fails', async () => {
      const ctx = makeContext('Bearer invalid-token');
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt malformed'));

      await expect(guard.canActivate(ctx)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    test('returns true and attaches payload to request when token is valid', async () => {
      const payload = { userId: '1', login: 'test', role: 'user' };
      jwtService.verifyAsync.mockResolvedValue(payload);

      const request = {
        headers: { authorization: 'Bearer valid-token' },
      } as any;
      const ctx = {
        getHandler: vi.fn(),
        getClass: vi.fn(),
        switchToHttp: () => ({ getRequest: () => request }),
      } as unknown as ExecutionContext;

      const result = await guard.canActivate(ctx);

      expect(result).toBe(true);
      expect(request['user']).toEqual(payload);
    });

    test('calls jwtService.verifyAsync with the correct token and secret', async () => {
      const token = 'mytoken';
      jwtService.verifyAsync.mockResolvedValue({ userId: '1' });

      const ctx = makeContext(`Bearer ${token}`);
      await guard.canActivate(ctx);

      expect(jwtService.verifyAsync).toHaveBeenCalledWith(token, {
        secret: process.env.JWT_SECRET_KEY,
      });
    });
  });
});
