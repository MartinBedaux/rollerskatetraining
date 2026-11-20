import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import type { Locale } from '#app/common/types/locale.types.js';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendEmail(
    to: string,
    subject: string,
    template: string,
    context: object,
  ) {
    await this.mailerService.sendMail({
      to,
      subject,
      template,
      context,
    });
  }

  async sendLessonSpotAvailableMail({
    email,
    firstName,
    lesson,
  }: {
    email: string;
    firstName: string;
    lesson: {
      id: number;
      startDateTime: Date;
      endDateTime: Date;
      title: string;
    };
  }) {
    const lessonUrl = `${process.env.FRONTEND_URL}/lessons/${lesson.id}`;
    await this.mailerService.sendMail({
      to: email,
      subject: 'Lesson spot available',
      template: 'lesson-spot-available',
      context: {
        firstName,
        lesson,
        lessonUrl,
      },
    });
  }

  async sendLessonCancelledMail({
    email,
    firstName,
    preferredLocale,
    lesson,
    recipientType,
  }: {
    email: string;
    firstName: string;
    preferredLocale: Locale | null;
    lesson: {
      id: number;
      startDateTime: Date;
      endDateTime: Date;
      title: string;
      location: {
        name: string;
      };
    };
    recipientType: 'attendee' | 'waiting-list';
  }) {
    const locale = preferredLocale === 'nl' ? 'nl' : 'en';

    const subject = locale === 'nl' ? 'Les geannuleerd' : 'Lesson cancelled';

    const template = `lesson-cancelled-${recipientType}.${locale}.hbs`;

    const formatDateTime = (date: Date) =>
      new Intl.DateTimeFormat(locale, {
        dateStyle: 'long',
        timeStyle: 'short',
      }).format(new Date(date));

    await this.mailerService.sendMail({
      to: email,
      subject,
      template,
      context: {
        firstName,
        lesson,
        formatDateTime,
      },
    });
  }
}
