import { Injectable, Optional } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import Handlebars from 'handlebars';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Locale } from '#app/common/types/locale.types.js';
import { FRONTEND_URL, MAIL_CONFIG } from '#app/config/app.config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

@Injectable()
export class MailService {
  private readonly transport = MAIL_CONFIG.transport;

  constructor(@Optional() private readonly mailerService?: MailerService) {}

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

  private async sendViaSmtp(
    to: string,
    subject: string,
    html: string,
    options?: {
      replyTo?: string;
    },
  ): Promise<void> {
    if (!this.mailerService) {
      throw new Error('SMTP mailer is not configured.');
    }

    await this.mailerService.sendMail({
      from: MAIL_CONFIG.from,
      to,
      subject,
      html,
      ...(options?.replyTo ? { replyTo: options.replyTo } : {}),
    });
  }

  private async sendViaLettermint(
    to: string,
    subject: string,
    html: string,
    options?: {
      replyTo?: string;
    },
  ): Promise<void> {
    const response = await fetch('https://api.lettermint.co/v1/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-lettermint-token': MAIL_CONFIG.lettermintApiToken!,
      },
      body: JSON.stringify({
        from: MAIL_CONFIG.from,
        to: [to],
        subject,
        html,
        ...(options?.replyTo ? { reply_to: [options.replyTo] } : {}),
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
    options?: {
      replyTo?: string;
    },
  ): Promise<void> {
    const html = await this.renderTemplate(template, context);

    if (this.transport === 'smtp') {
      await this.sendViaSmtp(to, subject, html, options);
      return;
    }

    if (this.transport === 'lettermint-api') {
      await this.sendViaLettermint(to, subject, html, options);
      return;
    }

    throw new Error(
      `Invalid MAIL_TRANSPORT: Expected "smtp" or "lettermint-api".`,
    );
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
    const lessonUrl = `${FRONTEND_URL}/lessons/${lesson.id}`;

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

  async sendContactMessage(contactMessage: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<void> {
    const contactEmail = MAIL_CONFIG.contactEmail;

    if (!contactEmail) {
      throw new Error('CONTACT_EMAIL is not configured');
    }

    await this.sendEmail(
      contactEmail,
      `New contact message: ${contactMessage.subject}`,
      'contact-message',
      {
        name: contactMessage.name,
        email: contactMessage.email,
        subject: contactMessage.subject,
        message: contactMessage.message,
      },
      {
        replyTo: contactMessage.email,
      },
    );
  }
}
