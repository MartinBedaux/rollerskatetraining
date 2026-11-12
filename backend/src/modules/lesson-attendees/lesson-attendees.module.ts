import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonAttendeesController } from './lesson-attendees.controller.js';
import { LessonAttendeesService } from './lesson-attendees.service.js';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { LessonModule } from '../lesson/lesson.module.js';
import { UserModule } from '../user/user.module.js';
import { CreditsModule } from '../credits/credits.module.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import { MailModule } from '../mail/mail.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([LessonAttendeesEntity, WaitingListEntity]),
    LessonModule,
    UserModule,
    CreditsModule,
    MailModule,
  ],
  controllers: [LessonAttendeesController],
  providers: [LessonAttendeesService],
  exports: [LessonAttendeesService],
})
export class LessonAttendeesModule {}
