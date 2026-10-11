import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonController } from './lesson.controller.js';
import { LessonEntity } from './lesson.entity.js';
import { LessonService } from './lesson.service.js';
import { CreditsModule } from '../credits/credits.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([LessonEntity]), CreditsModule],
  controllers: [LessonController],
  providers: [LessonService],
  exports: [LessonService],
})
export class LessonModule {}
