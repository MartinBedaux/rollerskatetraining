import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonController } from './lesson.controller.js';
import { LessonEntity } from './entities/lesson.entity.js';
import { LessonService } from './lesson.service.js';
import { CreditsModule } from '../credits/credits.module.js';
import { UserEntity } from '../user/entities/user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([LessonEntity, UserEntity]),
    CreditsModule,
  ],
  controllers: [LessonController],
  providers: [LessonService],
  exports: [LessonService],
})
export class LessonModule {}
