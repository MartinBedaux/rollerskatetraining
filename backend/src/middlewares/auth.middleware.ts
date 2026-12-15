import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Response } from 'express';
import { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '#app/config/app.config.js';
import { UserService } from '#app/modules/user/user.service.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly userService: UserService) {}

  async use(req: ExpressRequestInterface, res: Response, next: NextFunction) {
    const token = req?.cookies?.access_token;

    if (!token) {
      req.user = undefined;
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        algorithms: ['HS256'],
      });

      if (
        typeof decoded === 'string' ||
        !('id' in decoded) ||
        typeof decoded.id !== 'number'
      ) {
        req.user = undefined;
        next();
        return;
      }

      const user = await this.userService.getById(decoded.id);

      if (
        !('tokenVersion' in decoded) ||
        typeof decoded.tokenVersion !== 'number' ||
        decoded.tokenVersion !== user.tokenVersion
      ) {
        req.user = undefined;
        next();
        return;
      }

      req.user = user;
      next();
    } catch (error) {
      console.error(
        'JWT verify error:',
        error instanceof Error ? error.message : error,
      );
      req.user = undefined;
      next();
    }
  }
}
