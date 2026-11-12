import { Module } from '@nestjs/common';
import { AdminLessonService } from './admin-lesson.service.js';
import { AdminLessonController } from './admin-lesson.controller.js';
import { LessonModule } from '#app/modules/lesson/lesson.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopPackageEntity } from '#app/modules/shop/entities/shop-package.entity.js';
import { ShopPackageTranslationEntity } from '#app/modules/shop/entities/shop-package-translation.entity.js';
import { LessonAttendeesModule } from '#app/modules/lesson-attendees/lesson-attendees.module.js';
import { CreditsModule } from '#app/modules/credits/credits.module.js';
import { MailModule } from '#app/modules/mail/mail.module.js';
import { UserModule } from '#app/modules/user/user.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ShopPackageEntity, ShopPackageTranslationEntity]),
    LessonModule,
    LessonAttendeesModule,
    CreditsModule,
    MailModule,
    UserModule,
  ],
  controllers: [AdminLessonController],
  providers: [AdminLessonService],
  exports: [],
})
export class AdminLessonModule {}
