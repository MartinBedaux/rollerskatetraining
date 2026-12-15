import { createParamDecorator } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';

export const User = createParamDecorator(
  (
    data: keyof NonNullable<ExpressRequestInterface['user']> | undefined,
    ctx: ExecutionContext,
  ) => {
    const request = ctx.switchToHttp().getRequest<ExpressRequestInterface>();

    if (!request.user) {
      return null;
    }

    if (data) {
      return request.user[data];
    }

    return request.user;
  },
);
