import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { LessonAttendeesService } from './lesson-attendees.service.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { User } from '../user/decorators/user.decorator.js';
import { LessonIdDto } from './dto/lesson-id.dto.js';
import { LessonResponseDto } from '../lesson/dto/lesson-response.dto.js';

@Controller()
@UseGuards(AuthGuard)
export class LessonAttendeesController {
  constructor(
    private readonly lessonAttendeesService: LessonAttendeesService,
  ) {}

  @Post('addattendee')
  async addAttendee(
    @Body() dto: LessonIdDto,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.addAttendee(
      dto.lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('cancelattendee')
  async cancelAttendee(
    @Body() dto: LessonIdDto,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.cancelAttendee(
      dto.lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('addtowaitinglist')
  async addToWaitingList(
    @Body() dto: LessonIdDto,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.addToWaitingList(
      dto.lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('cancelwaitinglist')
  async cancelWaitingList(
    @Body() dto: LessonIdDto,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.cancelWaitingList(
      dto.lessonId,
      currentUserId,
    );

    return { result };
  }

  @Get('lessonattendees/user')
  async getUserLessons(
    @User('id') currentUserId: number,
    @Query('locale') locale?: string,
  ): Promise<LessonResponseDto[]> {
    return this.lessonAttendeesService.getUserLessons(currentUserId, locale);
  }
}
