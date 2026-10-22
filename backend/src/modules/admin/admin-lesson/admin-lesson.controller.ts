import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { RoleGuard } from '#app/guards/role/role.guard.js';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminLessonService } from './admin-lesson.service.js';
import { LessonService } from '#app/modules/lesson/lesson.service.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';

@Controller()
@Roles(Role.ADMIN)
@UseGuards(AuthGuard, RoleGuard)
export class AdminLessonController {
  constructor(
    private readonly adminLessonService: AdminLessonService,
    private readonly lessonService: LessonService,
  ) {}

  @Get('admin/lessons')
  async getLessons() {
    return this.lessonService.getAdminLessons();
  }

  @Get('admin/past-lessons')
  async getPastLessons() {
    return this.lessonService.getAdminPastLessons();
  }
}
