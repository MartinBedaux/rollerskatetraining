import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity.js';
import { AuthGuard } from '../../guards/auth/auth.guard.js';
import { ResetPasswordTokenEntity } from './entities/reset-password-token.entity.js';
import { MailModule } from '../mail/mail.module.js';
import { EmailVerificationEntity } from './entities/email-verification.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ResetPasswordTokenEntity,
      EmailVerificationEntity,
    ]),
    MailModule,
  ],
  controllers: [UserController],
  providers: [UserService, AuthGuard],
  exports: [UserService],
})
export class UserModule {}
