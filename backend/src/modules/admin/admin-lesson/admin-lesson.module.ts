import { Module } from '@nestjs/common';
import { AdminLessonService } from './admin-lesson.service.js';
import { AdminLessonController } from './admin-lesson.controller.js';
import { LessonModule } from '#app/modules/lesson/lesson.module.js';

@Module({
  imports: [LessonModule],
  controllers: [AdminLessonController],
  providers: [AdminLessonService],
  exports: [],
})
export class AdminLessonModule {}
