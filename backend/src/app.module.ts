import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module.js';
import { ConfigModule } from '@nestjs/config';
import dataSource from './config/typeorm.config.js';
import { AuthMiddleware } from './middlewares/auth.middleware.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { LessonModule } from './modules/lesson/lesson.module.js';
import { LocationModule } from './modules/location/location.module.js';
import { LessonAttendeesModule } from './modules/lesson-attendees/lesson-attendees.module.js';
import { AdminLessonModule } from './modules/admin/admin-lesson/admin-lesson.module.js';
import { ShopModule } from './modules/shop/shop.module.js';
import { AdminShopModule } from './modules/admin/admin-shop/admin-shop.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, HttpAdapterHost } from '@nestjs/core';
import { ContactModule } from './modules/contact/contact.module.js';
import { LoggerModule } from 'nestjs-pino';
import { APP_FILTER } from '@nestjs/core';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { PinoLogger } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { RegistrationSourceModule } from './modules/registration-source/registration-source.module.js';
import { CsrfMiddleware } from './middlewares/csrf.middleware.js';
import { ScheduleModule } from '@nestjs/schedule';
import { getClientIp } from '#app/common/utils/get-client-ip.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',

        serializers: {
          req: (req: {
            id?: string;
            method?: string;
            url?: string;
            socket?: {
              remoteAddress?: string;
            };
          }) => ({
            id: req.id,
            method: req.method,
            url: req.url?.split('?')[0],
            remoteAddress: req.socket?.remoteAddress,
          }),
        },

        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                  ignore: 'pid,hostname',
                },
              }
            : undefined,

        genReqId: (req, res) => {
          const requestId = randomUUID();
          res.setHeader('X-Request-Id', requestId);
          return requestId;
        },

        redact: {
          paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'req.headers["set-cookie"]',
            'req.body.password',
            'req.body.currentPassword',
            'req.body.newPassword',
            'req.body.token',
            'req.body.accessToken',
            'req.body.refreshToken',
            'res.headers["set-cookie"]',
          ],
          censor: '[REDACTED]',
        },

        autoLogging: {
          ignore: (req) => req.url === '/health',
        },
      },
    }),
    TypeOrmModule.forRoot(dataSource.options),
    ScheduleModule.forRoot(),
    UserModule,
    AdminModule,
    LessonModule,
    LocationModule,
    LessonAttendeesModule,
    AdminLessonModule,
    ShopModule,
    AdminShopModule,
    PaymentsModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 10,
        getTracker: (req: Record<string, any>) => getClientIp(req),
      },
    ]),
    ContactModule,
    RegistrationSourceModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useFactory: (adapterHost: HttpAdapterHost, logger: PinoLogger) =>
        new AllExceptionsFilter(adapterHost, logger),
      inject: [HttpAdapterHost, PinoLogger],
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CsrfMiddleware, AuthMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
