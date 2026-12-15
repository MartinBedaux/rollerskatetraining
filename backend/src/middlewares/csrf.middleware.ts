import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { FRONTEND_URL } from '#app/config/app.config.js';
import type { NextFunction, Response } from 'express';
import type { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private readonly allowedOrigin: string;

  constructor() {
    this.allowedOrigin = FRONTEND_URL;
  }

  use(req: ExpressRequestInterface, res: Response, next: NextFunction): void {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

    if (safeMethods.includes(req.method)) {
      next();
      return;
    }

    const isPaymentWebhook =
      req.method === 'POST' &&
      ['/payments/stripe/webhook', '/payments/webhook'].includes(req.path);

    if (isPaymentWebhook) {
      next();
      return;
    }

    const origin = req.headers.origin;

    if (!origin || origin !== this.allowedOrigin) {
      console.warn('[AUTH_REFRESH] csrf_rejected');
      throw new ForbiddenException('Invalid request origin');
    }

    next();
  }
}
