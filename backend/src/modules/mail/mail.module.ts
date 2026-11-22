import 'dotenv/config';

import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { MailService } from './mail.service.js';
import { MailController } from './mail.controller.js';

const mailTransport = process.env.MAIL_TRANSPORT;

if (!['smtp', 'lettermint-api'].includes(mailTransport ?? '')) {
  throw new Error(
    `Invalid MAIL_TRANSPORT: "${mailTransport}". Expected "smtp" or "lettermint-api".`,
  );
}

const mailerImports =
  mailTransport === 'smtp'
    ? [
        MailerModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: (configService: ConfigService) => {
            const host = configService.get<string>('SMTP_HOST');
            const port = Number(configService.get<string>('SMTP_PORT'));
            const user = configService.get<string>('SMTP_USER');
            const password = configService.get<string>('SMTP_PASSWORD');

            if ((user && !password) || (!user && password)) {
              throw new Error(
                'SMTP_USER and SMTP_PASSWORD must either both be set or both be empty.',
              );
            }

            return {
              transport: {
                host,
                port,
                secure: configService.get<string>('SMTP_SECURE') === 'true',
                ...(user && password
                  ? {
                      auth: {
                        user,
                        pass: password,
                      },
                    }
                  : {}),
              },
            };
          },
        }),
      ]
    : [];

@Module({
  imports: [ConfigModule, ...mailerImports],
  providers: [MailService],
  controllers: [MailController],
  exports: [MailService],
})
export class MailModule {}
