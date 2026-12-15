import { jest } from '@jest/globals';
import type { ExecutionContext } from '@nestjs/common';
import { ForbiddenException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { RoleGuard } from './role.guard.js';
import { Role } from '#app/enums/role.enum.js';

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let reflector: jest.Mocked<Reflector>;

  const createContext = (user?: { role: Role }) =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    } as unknown as jest.Mocked<Reflector>;

    guard = new RoleGuard(reflector);
  });

  it('should deny access when no user is present', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);

    expect(() => guard.canActivate(createContext())).toThrow(
      ForbiddenException,
    );
  });

  it('should deny access when role metadata is missing', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(() =>
      guard.canActivate(createContext({ role: Role.ADMIN })),
    ).toThrow(ForbiddenException);
  });

  it('should deny access when the required roles are empty', () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    expect(() =>
      guard.canActivate(createContext({ role: Role.ADMIN })),
    ).toThrow(ForbiddenException);
  });

  it('should deny access when the user has the wrong role', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);

    expect(() => guard.canActivate(createContext({ role: Role.USER }))).toThrow(
      ForbiddenException,
    );
  });

  it('should allow access when the user has the required role', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN]);

    expect(guard.canActivate(createContext({ role: Role.ADMIN }))).toBe(true);
  });

  it('should allow access when one of multiple roles matches', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.ADMIN, Role.TRAINER]);

    expect(guard.canActivate(createContext({ role: Role.TRAINER }))).toBe(true);
  });
});
