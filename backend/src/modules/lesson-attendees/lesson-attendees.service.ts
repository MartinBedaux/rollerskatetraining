import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessonAttendeesEntity } from '#app/modules/lesson-attendees/entities/lesson-attendees.entity.js';
import { DataSource, IsNull, Repository } from 'typeorm';
import { LessonService } from '../lesson/lesson.service.js';
import { UserService } from '../user/user.service.js';
import { CreditsService } from '../credits/credits.service.js';
import { CreditTransactionType } from '../credits/enums/credit-transaction-type.enum.js';
import { AddAttendeeResult } from './enums/add-attendee-result.enum.js';
import { CancelAttendeeResult } from './enums/cancel-attendee-result.enum.js';
import { AddToWaitingListResult } from './enums/add-to-waiting-list-result.enum.js';
import { WaitingListEntity } from '#app/modules/lesson-attendees/entities/waiting-list.entity.js';
import { CancelWaitingListResult } from './enums/cancel-waiting-list-result.enum.js';
import { MailService } from '#app/modules/mail/mail.service.js';
import { LessonResponseDto } from '../lesson/dto/lesson-response.dto.js';
import { LessonLevel } from '../lesson/enums/lesson-level.enum.js';

@Injectable()
export class LessonAttendeesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(LessonAttendeesEntity)
    private readonly lessonAttendeesRepository: Repository<LessonAttendeesEntity>,
    @InjectRepository(WaitingListEntity)
    private readonly waitingListRepository: Repository<WaitingListEntity>,
    private readonly lessonService: LessonService,
    private readonly userService: UserService,
    private readonly creditsService: CreditsService,
    private readonly mailService: MailService,
  ) {}

  async addAttendee(
    lessonId: number,
    userId: number,
  ): Promise<AddAttendeeResult> {
    await this.userService.getById(userId);

    return this.dataSource.transaction(async (manager) => {
      const lesson = await this.lessonService.getLessonForUpdate(
        lessonId,
        manager,
      );

      if (lesson.startDateTime < new Date()) {
        return AddAttendeeResult.LESSON_STARTED;
      }

      const capacity = lesson.location?.capacity;

      if (capacity != null && lesson.attendeeCount >= capacity) {
        return AddAttendeeResult.LESSON_FULL;
      }

      const lessonAttendeesRepository = manager.getRepository(
        LessonAttendeesEntity,
      );

      const existingAttendee = await lessonAttendeesRepository.findOne({
        where: { lessonId, userId },
      });

      if (existingAttendee?.cancelDate === null) {
        return AddAttendeeResult.ALREADY_ATTENDING;
      }

      const transaction = await this.creditsService.consume(
        userId,
        lessonId,
        manager,
      );

      if (!transaction) {
        return AddAttendeeResult.INSUFFICIENT_CREDITS;
      }

      if (existingAttendee) {
        await lessonAttendeesRepository.update(
          { id: existingAttendee.id },
          { cancelDate: null },
        );
      } else {
        await lessonAttendeesRepository.save({
          lessonId,
          userId,
          addDate: new Date(),
        });
      }

      return AddAttendeeResult.ADDED;
    });
  }

  async cancelAttendee(
    lessonId: number,
    userId: number,
  ): Promise<CancelAttendeeResult> {
    await this.userService.getById(userId);

    // only cancel if the lesson starts in more then 48 hours from now
    // const cancellationDeadline = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const cancellationDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const lessonStartDateTime =
      await this.lessonService.getLessonStartDateTime(lessonId);
    if (lessonStartDateTime < cancellationDeadline) {
      return CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED;
    }

    const result = await this.dataSource.transaction(async (manager) => {
      // Load lesson to lock and avoid concurrent updates
      await this.lessonService.getLessonForUpdate(lessonId, manager);

      const lessonAttendeesRepository = manager.getRepository(
        LessonAttendeesEntity,
      );

      const attendee = await lessonAttendeesRepository.findOne({
        where: { lessonId, userId },
      });

      if (!attendee || attendee.cancelDate !== null) {
        return CancelAttendeeResult.ATTENDEE_NOT_FOUND;
      }

      const updateResult = await lessonAttendeesRepository.update(
        { lessonId, userId },
        { cancelDate: new Date() },
      );

      if (updateResult.affected === 0) {
        return CancelAttendeeResult.ATTENDEE_NOT_FOUND;
      }

      await this.creditsService.refund(
        userId,
        1,
        CreditTransactionType.LESSON_CANCELLATION_REFUND,
        null,
        lessonId,
        manager,
      );

      return CancelAttendeeResult.CANCELLED;
    });

    if (result === CancelAttendeeResult.CANCELLED) {
      const lesson = await this.lessonService.getLesson(lessonId);
      const capacity = lesson.location?.capacity;

      if (capacity != null && lesson.attendeeCount < capacity) {
        await this.notifyWaitingList(lesson, userId);
      }
    }

    return result;
  }

  async getLessonAttendees(lessonId: number): Promise<number[]> {
    const attendees = await this.lessonAttendeesRepository.find({
      where: {
        lessonId,
        cancelDate: IsNull(),
      },
    });

    return attendees.map((attendee) => attendee.userId);
  }

  async getUserLessons(
    userId: number,
    locale?: string,
  ): Promise<LessonResponseDto[]> {
    const attendeeRecords = await this.lessonAttendeesRepository.find({
      where: {
        userId,
        cancelDate: IsNull(),
      },
      select: {
        lessonId: true,
      },
    });

    const lessonIds = attendeeRecords.map((attendee) => attendee.lessonId);

    if (lessonIds.length === 0) {
      return [];
    }

    const lessons = await this.lessonService.getLessons(
      LessonLevel.ALL,
      locale,
    );

    return lessons.filter((lesson) => lessonIds.includes(lesson.id));
  }

  private async notifyWaitingList(
    lesson: LessonResponseDto,
    cancellingUserId: number,
  ): Promise<void> {
    const waitingList = await this.waitingListRepository.find({
      where: {
        lessonId: lesson.id,
        cancelDate: IsNull(),
      },
    });

    if (waitingList.length === 0) {
      return;
    }

    const lessonAttendees = await this.getLessonAttendees(lesson.id);

    const userIds = waitingList
      .map((attendee) => attendee.userId)
      .filter((userId) => !lessonAttendees.includes(userId))
      .filter((userId) => userId !== cancellingUserId);

    if (userIds.length === 0) {
      return;
    }

    for (const userId of userIds) {
      const user = await this.userService.getById(userId);

      await this.mailService.sendLessonSpotAvailableMail({
        email: user.email,
        firstName: user.firstName,
        lesson,
      });
    }
  }

  async addToWaitingList(
    lessonId: number,
    userId: number,
  ): Promise<AddToWaitingListResult> {
    await this.userService.getById(userId);
    const lesson = await this.lessonService.getLesson(lessonId);

    if (lesson.startDateTime < new Date()) {
      return AddToWaitingListResult.LESSON_STARTED;
    }

    const capacity = lesson.location?.capacity;

    if (capacity != null && lesson.attendeeCount < capacity) {
      return AddToWaitingListResult.SPOT_AVAILABLE;
    }

    const allreadyOnWaitingList = await this.waitingListRepository.findOne({
      where: { lessonId, userId },
    });

    if (allreadyOnWaitingList?.cancelDate === null) {
      return AddToWaitingListResult.ALREADY_ON_WAITING_LIST;
    }

    if (allreadyOnWaitingList) {
      await this.waitingListRepository.update(
        { id: allreadyOnWaitingList.id },
        { cancelDate: null },
      );
    } else {
      await this.waitingListRepository.save({
        lessonId,
        userId,
      });
    }

    return AddToWaitingListResult.ADDED;
  }

  async cancelWaitingList(
    lessonId: number,
    userId: number,
  ): Promise<CancelWaitingListResult> {
    await this.userService.getById(userId);
    await this.lessonService.getById(lessonId);

    const waitingListRecord = await this.waitingListRepository.findOne({
      where: { lessonId, userId },
    });

    if (!waitingListRecord) {
      return CancelWaitingListResult.NOT_ON_WAITING_LIST;
    }

    if (waitingListRecord.cancelDate !== null) {
      return CancelWaitingListResult.ALREADY_CANCELLED;
    }

    await this.waitingListRepository.update(
      { id: waitingListRecord.id },
      { cancelDate: new Date() },
    );

    const lesson = await this.lessonService.getLesson(lessonId);
    const capacity = lesson.location?.capacity;

    if (capacity != null && lesson.attendeeCount < capacity) {
      return CancelWaitingListResult.SPOT_AVAILABLE;
    }

    return CancelWaitingListResult.CANCELLED;
  }
}
