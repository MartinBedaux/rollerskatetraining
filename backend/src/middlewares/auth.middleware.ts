import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Response } from 'express';
import { ExpressRequestInterface } from '#app/types/express-request.interface.js';
import * as jwt from 'jsonwebtoken';
import { JWT_SECRET } from '#app/config.js';
import { UserService } from '#app/modules/user/user.service.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly userService: UserService) {}

  async use(req: ExpressRequestInterface, res: Response, next: NextFunction) {
    // if (!req.headers.authorization) {
    //   req.user = undefined;
    //   next();
    //   return;
    // }

    // const token = req.headers.authorization.split(' ')[1];

    // const authHeader = req.headers.authorization;

    // const cookieToken = req?.cookies?.access_token;
    // console.log('cookieToken', cookieToken);

    const token = req?.cookies?.access_token;

    if (!token) {
      req.user = undefined;
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);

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
      req.user = user;
      next();
    } catch {
      req.user = undefined;
      next();
    }
  }
}
