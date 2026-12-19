import { jest } from '@jest/globals';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '#app/enums/role.enum.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { RoleGuard } from '#app/guards/role.guard.js';

jest.unstable_mockModule('./lesson.service.js', () => ({
  LessonService: class LessonService {},
}));

const { LessonController } = await import('./lesson.controller.js');

type Handler = (...args: never[]) => unknown;

function getHandler(name: 'createLesson' | 'updateLesson'): Handler {
  const descriptor = Object.getOwnPropertyDescriptor(
    LessonController.prototype,
    name,
  );

  if (!descriptor || typeof descriptor.value !== 'function') {
    throw new Error(`Handler ${name} not found`);
  }

  return descriptor.value as Handler;
}

const handlers = [
  { name: 'createLesson', handler: getHandler('createLesson') },
  { name: 'updateLesson', handler: getHandler('updateLesson') },
];

describe('LessonController authorization', () => {
  let authGuard: AuthGuard;
  let roleGuard: RoleGuard;

  const createContext = (
    handler: Handler,
    user?: { role: Role },
  ): ExecutionContext =>
    ({
      getHandler: () => handler,
      getClass: () => LessonController,
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    authGuard = new AuthGuard();
    roleGuard = new RoleGuard(new Reflector());
  });

  describe.each(handlers)('$name', ({ handler }) => {
    it('requires an authenticated user', () => {
      const context = createContext(handler);

      expect(() => authGuard.canActivate(context)).toThrow(
        UnauthorizedException,
      );
    });

    it('rejects authenticated non-admin users', () => {
      const context = createContext(handler, { role: Role.USER });

      expect(authGuard.canActivate(context)).toBe(true);
      expect(() => roleGuard.canActivate(context)).toThrow(ForbiddenException);
    });

    it('allows authenticated admins', () => {
      const context = createContext(handler, { role: Role.ADMIN });

      expect(authGuard.canActivate(context)).toBe(true);
      expect(roleGuard.canActivate(context)).toBe(true);
    });

    it('declares ADMIN as the required role', () => {
      expect(Reflect.getMetadata('roles', handler)).toEqual([Role.ADMIN]);
    });
  });
});
