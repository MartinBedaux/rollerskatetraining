import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendEmail(to: string, subject: string, template: string, context: any) {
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
}
