import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';

import { MAIL_CONFIG } from '#app/config/app.config.js';
import { MailService } from './mail.service.js';
import { MailController } from './mail.controller.js';

const mailerImports =
  MAIL_CONFIG.transport === 'smtp'
    ? [
        MailerModule.forRoot({
          transport: {
            host: MAIL_CONFIG.smtp!.host,
            port: MAIL_CONFIG.smtp!.port,
            secure: MAIL_CONFIG.smtp!.secure,
            ...(MAIL_CONFIG.smtp!.auth
              ? {
                  auth: {
                    user: MAIL_CONFIG.smtp!.auth.user,
                    pass: MAIL_CONFIG.smtp!.auth.pass,
                  },
                }
              : {}),
          },
        }),
      ]
    : [];

@Module({
  imports: [...mailerImports],
  providers: [MailService],
  controllers: [MailController],
  exports: [MailService],
})
export class MailModule {}
