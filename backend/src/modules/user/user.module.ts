import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity.js';
import { AuthGuard } from '../../guards/auth.guard.js';
import { ResetPasswordTokenEntity } from './entities/reset-password-token.entity.js';
import { MailModule } from '../mail/mail.module.js';
import { EmailVerificationEntity } from './entities/email-verification.entity.js';
import { PasswordPolicyService } from './password/password-policy.service.js';
import { PasswordHashService } from './password/password-hash.service.js';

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
  providers: [
    UserService,
    AuthGuard,
    PasswordPolicyService,
    PasswordHashService,
  ],
  exports: [UserService],
})
export class UserModule {}
