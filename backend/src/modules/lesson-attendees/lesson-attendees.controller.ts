import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LessonAttendeesService } from './lesson-attendees.service.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { User } from '../user/decorators/user.decorator.js';

@Controller()
@UseGuards(AuthGuard)
export class LessonAttendeesController {
  constructor(
    private readonly lessonAttendeesService: LessonAttendeesService,
  ) {}

  @Post('addattendee')
  async addAttendee(
    @Body('lessonId') lessonId: number,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.addAttendee(
      lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('cancelattendee')
  async cancelAttendee(
    @Body('lessonId') lessonId: number,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.cancelAttendee(
      lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('addtowaitinglist')
  async addToWaitingList(
    @Body('lessonId') lessonId: number,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.addToWaitingList(
      lessonId,
      currentUserId,
    );

    return { result };
  }

  @Post('cancelwaitinglist')
  async cancelWaitingList(
    @Body('lessonId') lessonId: number,
    @User('id') currentUserId: number,
  ) {
    const result = await this.lessonAttendeesService.cancelWaitingList(
      lessonId,
      currentUserId,
    );

    return { result };
  }

  @Get('lessonattendees')
  async getLessonAttendees(
    @Body('lessonId') lessonId: number,
  ): Promise<{ result: number[] }> {
    const result =
      await this.lessonAttendeesService.getLessonAttendees(lessonId);

    return { result };
  }
}
