import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { RoleGuard } from '#app/guards/role/role.guard.js';
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AdminLessonService } from './admin-lesson.service.js';
import { LessonService } from '#app/modules/lesson/lesson.service.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';
import { AdminLessonResponseDto } from '#app/modules/lesson/dto/admin-lesson-response.dto.js';

@Controller()
@Roles(Role.ADMIN)
@UseGuards(AuthGuard, RoleGuard)
export class AdminLessonController {
  constructor(
    private readonly adminLessonService: AdminLessonService,
    private readonly lessonService: LessonService,
  ) {}

  @Get('admin/lessons')
  async getLessons(): Promise<AdminLessonResponseDto[]> {
    return this.lessonService.getAdminLessons();
  }

  @Get('admin/lessons/:id')
  async getLesson(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AdminLessonResponseDto> {
    return this.lessonService.getAdminLesson(id);
  }

  @Get('admin/past-lessons')
  async getPastLessons(): Promise<AdminLessonResponseDto[]> {
    return this.lessonService.getAdminPastLessons();
  }
}
