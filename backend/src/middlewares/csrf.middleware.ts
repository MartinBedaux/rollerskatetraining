import { ForbiddenException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Response } from 'express';
import type { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private readonly allowedOrigin: string;

  constructor(configService: ConfigService) {
    const frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(frontendUrl);
    } catch {
      throw new Error('FRONTEND_URL must be a valid absolute URL');
    }

    if (
      !['http:', 'https:'].includes(parsedUrl.protocol) ||
      parsedUrl.pathname !== '/' ||
      parsedUrl.search ||
      parsedUrl.hash ||
      parsedUrl.username ||
      parsedUrl.password
    ) {
      throw new Error('FRONTEND_URL must contain only a valid origin');
    }

    if (
      process.env.NODE_ENV === 'production' &&
      parsedUrl.protocol !== 'https:'
    ) {
      throw new Error('FRONTEND_URL must use HTTPS in production');
    }

    this.allowedOrigin = parsedUrl.origin;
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

    // debug
    const originAccepted = Boolean(origin && origin === this.allowedOrigin);

    console.info('[AUTH_REFRESH] csrf_check', {
      method: req.method,
      path: req.path,
      receivedOrigin: origin ?? null,
      allowedOrigin: this.allowedOrigin,
      accepted: originAccepted,
    });

    if (!origin || origin !== this.allowedOrigin) {
      console.warn('[AUTH_REFRESH] csrf_rejected');
      throw new ForbiddenException('Invalid request origin');
    }

    next();
  }
}
