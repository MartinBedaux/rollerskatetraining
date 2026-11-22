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
import { APP_GUARD } from '@nestjs/core';
import { ContactModule } from './modules/contact/contact.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(dataSource.options),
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
      },
    ]),
    ContactModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
