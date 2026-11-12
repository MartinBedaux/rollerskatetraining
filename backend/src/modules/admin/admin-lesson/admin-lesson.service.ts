import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LessonEntity } from '#app/modules/lesson/entities/lesson.entity.js';
import { LessonStatus } from '#app/modules/lesson/enums/lesson-status.enum.js';
import { LessonService } from '#app/modules/lesson/lesson.service.js';
import { LessonAttendeesService } from '#app/modules/lesson-attendees/lesson-attendees.service.js';
import { CreditsService } from '#app/modules/credits/credits.service.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { UserService } from '#app/modules/user/user.service.js';
import { MailService } from '#app/modules/mail/mail.service.js';

@Injectable()
export class AdminLessonService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly lessonService: LessonService,
    private readonly lessonAttendeesService: LessonAttendeesService,
    private readonly creditsService: CreditsService,
    private readonly userService: UserService,
    private readonly mailService: MailService,
  ) {}

  async cancelLesson(
    lessonId: number,
    cancellationReason?: string,
  ): Promise<ActionResponse> {
    const notificationData = await this.dataSource.transaction(
      async (manager) => {
        const lesson = await this.lessonService.getLessonForUpdate(
          lessonId,
          manager,
        );

        if (lesson.status === LessonStatus.CANCELLED) {
          throw new BadRequestException('Lesson is already cancelled');
        }

        const attendeeIds = [...new Set(lesson.attendeeIds)];
        const waitingListIds = [
          ...new Set(
            lesson.waitingListIds.filter((id) => !attendeeIds.includes(id)),
          ),
        ];

        const users = await this.userService.getUsersByIds([
          ...attendeeIds,
          ...waitingListIds,
        ]);

        const usersById = new Map(users.map((user) => [user.id, user]));

        const lessonRepository = manager.getRepository(LessonEntity);

        await lessonRepository.update(lessonId, {
          status: LessonStatus.CANCELLED,
          cancelledAt: new Date(),
          cancellationReason: cancellationReason?.trim() || null,
        });

        for (const userId of attendeeIds) {
          await this.creditsService.refundCancelledLesson(
            userId,
            lessonId,
            manager,
          );
        }

        return {
          lesson: {
            id: lesson.id,
            title: lesson.title,
            startDateTime: lesson.startDateTime,
            endDateTime: lesson.endDateTime,
            location: {
              name: lesson.location.name,
            },
          },
          attendees: attendeeIds
            .map((id) => usersById.get(id))
            .filter((user) => user !== undefined),
          waitingList: waitingListIds
            .map((id) => usersById.get(id))
            .filter((user) => user !== undefined),
        };
      },
    );

    const emailPromises = [
      ...notificationData.attendees.map((user) =>
        this.mailService.sendLessonCancelledMail({
          email: user.email,
          firstName: user.firstName,
          preferredLocale: user.preferredLocale,
          lesson: notificationData.lesson,
          recipientType: 'attendee',
        }),
      ),
      ...notificationData.waitingList.map((user) =>
        this.mailService.sendLessonCancelledMail({
          email: user.email,
          firstName: user.firstName,
          preferredLocale: user.preferredLocale,
          lesson: notificationData.lesson,
          recipientType: 'waiting-list',
        }),
      ),
    ];

    const results = await Promise.allSettled(emailPromises);

    const failedEmails = results.filter(
      (result) => result.status === 'rejected',
    );

    if (failedEmails.length > 0) {
      console.error(
        `${failedEmails.length} cancellation email(s) could not be sent.`,
        failedEmails,
      );
    }

    return { success: true };
  }
}
