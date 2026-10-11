import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Response } from "express";
import { ExpressRequestInterface } from "src/types/express-request.interface";
import { verify } from "jsonwebtoken";
import { JWT_SECRET } from "src/config";
import { UserService } from "src/user/user.service";

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly userService: UserService) {}

  async use(req: ExpressRequestInterface, res: Response, next: NextFunction) {
    if (!req.headers.authorization) {
      req.user = undefined;
      next();
      return;
    }

    const token = req.headers.authorization.split(' ')[1];

    try {
      const decode = verify(token, JWT_SECRET);
      const user = await this.userService.getById(decode.id);
      req.user = user;
      next();
    } catch (error) {
      req.user = undefined;
      next();
    }
  }
}
