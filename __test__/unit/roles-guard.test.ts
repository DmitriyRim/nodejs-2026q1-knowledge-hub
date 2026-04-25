import { beforeEach, describe, test, vi, expect } from 'vitest';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../../src/auth/roles.guard';
import { ROLES_KEY } from '../../src/auth/decorators/roles.decorator';
import { Role } from '../../src/auth/interfaces/role.enum';

const makeContext = (user?: object): ExecutionContext => {
  const request = { user };

  return {
    getHandler: vi.fn(),
    getClass: vi.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
};

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: { getAllAndOverride: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    reflector = { getAllAndOverride: vi.fn() };
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  test('Returns true when no roles are required on the route', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const ctx = makeContext();

    expect(guard.canActivate(ctx)).toBe(true);
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
  });

  test('Throws ForbiddenException when roles are required but user is not authenticated', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const ctx = makeContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  test('Throws ForbiddenException when user role does not match required roles', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const ctx = makeContext({ role: Role.VIEWER });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  test('Returns true when user role matches one of the required roles', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN, Role.EDITOR]);
    const ctx = makeContext({ role: Role.EDITOR });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  test('Returns true when user has admin role and admin is required', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const ctx = makeContext({ role: Role.ADMIN });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  test('Throws ForbiddenException with "No access" when user role is not in required roles', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const ctx = makeContext({ role: Role.VIEWER });

    expect(() => guard.canActivate(ctx)).toThrow(
      new ForbiddenException('No access'),
    );
  });

  test('Throws ForbiddenException with "User not authenticated" when user is missing', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);
    const ctx = makeContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(
      new ForbiddenException('User not authenticated'),
    );
  });
});
