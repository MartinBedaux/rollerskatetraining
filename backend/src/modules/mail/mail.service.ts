import { Injectable } from '@nestjs/common';
import Handlebars from 'handlebars';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Locale } from '#app/common/types/locale.types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

@Injectable()
export class MailService {
  private async renderTemplate(
    template: string,
    context: object,
  ): Promise<string> {
    const filename = template.endsWith('.hbs') ? template : `${template}.hbs`;

    const templatePath = join(__dirname, 'templates', filename);
    const templateSource = await readFile(templatePath, 'utf8');

    const compiledTemplate = Handlebars.compile(templateSource, {
      strict: true,
    });

    return compiledTemplate(context);
  }

  private async sendViaLettermint(
    to: string,
    subject: string,
    html: string,
  ): Promise<void> {
    const token = process.env.LETTERMINT_API_TOKEN;
    const from = process.env.MAIL_FROM;

    if (!token) {
      throw new Error('LETTERMINT_API_TOKEN is not configured');
    }

    if (!from) {
      throw new Error('MAIL_FROM is not configured');
    }

    const response = await fetch('https://api.lettermint.co/v1/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-lettermint-token': token,
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const responseBody = await response.text();

      throw new Error(
        `Lettermint API request failed (${response.status}): ${
          responseBody || response.statusText
        }`,
      );
    }
  }

  async sendEmail(
    to: string,
    subject: string,
    template: string,
    context: object,
  ): Promise<void> {
    const html = await this.renderTemplate(template, context);

    await this.sendViaLettermint(to, subject, html);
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
  }): Promise<void> {
    const lessonUrl = `${process.env.FRONTEND_URL}/lessons/${lesson.id}`;

    await this.sendEmail(
      email,
      'Lesson spot available',
      'lesson-spot-available',
      {
        firstName,
        lesson,
        lessonUrl,
      },
    );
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
      location: { name: string };
    };
    recipientType: 'attendee' | 'waiting-list';
  }): Promise<void> {
    const locale = preferredLocale === 'nl' ? 'nl' : 'en';
    const subject = locale === 'nl' ? 'Les geannuleerd' : 'Lesson cancelled';
    const template = `lesson-cancelled-${recipientType}.${locale}.hbs`;

    const formatDateTime = (date: Date) =>
      new Intl.DateTimeFormat(locale, {
        dateStyle: 'long',
        timeStyle: 'short',
      }).format(new Date(date));

    await this.sendEmail(email, subject, template, {
      firstName,
      lesson,
      formatDateTime,
    });
  }
}
