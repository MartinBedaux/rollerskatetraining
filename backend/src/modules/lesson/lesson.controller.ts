import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LessonService } from './lesson.service.js';
import { CreateLessonDto } from '#app/modules/lesson/dto/create-lesson.dto.js';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';

@Controller()
@UseGuards(AuthGuard)
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Post('lesson')
  async createLesson(
    @Body('lessons') lessons: CreateLessonDto | CreateLessonDto[],
  ) {
    return this.lessonService.createLesson(lessons);
  }

  @Get('lessons')
  async getLessons(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('level') level: LessonLevel = LessonLevel.ALL,
  ) {
    return this.lessonService.getLessons(Number(page), Number(limit), level);
  }

  @Get('lessons/:id')
  async getLesson(@Param('id') id: number) {
    console.log('getLesson id', id);
    return this.lessonService.getLesson(id);
  }
}
