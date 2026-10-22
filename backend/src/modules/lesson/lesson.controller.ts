import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LessonService } from './lesson.service.js';
import { CreateLessonDto } from '#app/modules/lesson/dto/create-lesson.dto.js';
import { UpdateLessonDto } from '#app/modules/lesson/dto/update-lesson.dto.js';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { ActionResponse } from '#app/types/action-response.interface.js';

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
  async getLessons(@Query('level') level: LessonLevel = LessonLevel.ALL) {
    return this.lessonService.getLessons(level);
  }

  @Get('lessons/:id')
  async getLesson(@Param('id') id: number) {
    return this.lessonService.getLesson(id);
  }

  @Put('lesson/:id')
  async updateLesson(
    @Param('id', ParseIntPipe) id: number,
    @Body('lesson') lesson: UpdateLessonDto,
  ): Promise<ActionResponse> {
    return this.lessonService.updateLesson(id, lesson);
  }
}
