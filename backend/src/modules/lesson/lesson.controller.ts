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
import { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { User } from '../user/decorators/user.decorator.js';
import { LessonResponseDto } from './dto/lesson-response.dto.js';
import { RoleGuard } from '#app/guards/role.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';

@Controller()
@UseGuards(AuthGuard)
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Post('lesson')
  async createLesson(@Body() dto: CreateLessonDto) {
    return this.lessonService.createLesson(dto);
  }

  @Get('lessons')
  async getLessons(
    @Query('level') level: LessonLevel | undefined,
    @Query('locale') locale: string | undefined,
  ) {
    return this.lessonService.getLessons(level, locale);
  }

  @Get('lessons/upcoming')
  async getUpcomingLessons(
    @User('id') currentUserId: number,
    @Query('locale') locale?: string,
  ): Promise<LessonResponseDto[]> {
    return this.lessonService.getUpcomingLessons(currentUserId, locale);
  }

  @Get('lessons/:id')
  async getLesson(
    @Param('id', ParseIntPipe) id: number,
    @Query('locale') locale: string | undefined,
  ) {
    return this.lessonService.getLesson(id, locale);
  }

  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  @Put('lesson/:id')
  async updateLesson(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLessonDto,
  ): Promise<ActionResponse> {
    return this.lessonService.updateLesson(id, dto);
  }
}
