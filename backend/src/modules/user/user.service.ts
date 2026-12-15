import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from '#app/modules/user/dto/create-user.dto.js';
import { UserEntity } from './entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  In,
  IsNull,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '#app/config/app.config.js';
import { LoginUserDto } from '#app/modules/user/dto/login-user.dto.js';
import { UpdateUserDto } from '#app/modules/user/dto/update-user.dto.js';
import { CreditBalanceEntity } from '../credits/entities/credit-balance.entity.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { MailService } from '#app/modules/mail/mail.service.js';
import { ResetPasswordTokenEntity } from './entities/reset-password-token.entity.js';
import { createHash, randomBytes } from 'crypto';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { EmailVerificationEntity } from './entities/email-verification.entity.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { VerifyEmailResult } from './enums/verify-email-result.enum.js';
import type { UserType } from '#app/modules/user/types/user.types.js';
import { Locale } from '#app/common/types/locale.types.js';
import { PasswordPolicyService } from './password/password-policy.service.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ChangePasswordError } from './password/change-password.errors.js';
import { PasswordHashService } from './password/password-hash.service.js';
import { RegistrationSourceEntity } from '../registration-source/entities/registration-source.entity.js';
import { RefreshSessionEntity } from './entities/refresh-session.entity.js';
import { APP_NAME, FRONTEND_URL } from '#app/config/app.config.js';

@Injectable()
export class UserService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(ResetPasswordTokenEntity)
    private readonly resetPasswordTokenRepository: Repository<ResetPasswordTokenEntity>,

    @InjectRepository(EmailVerificationEntity)
    private readonly emailVerificationRepository: Repository<EmailVerificationEntity>,

    private readonly mailService: MailService,

    private readonly passwordPolicyService: PasswordPolicyService,

    private readonly passwordHashService: PasswordHashService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<ActionResponse> {
    await this.passwordPolicyService.validatePassword(createUserDto.password);

    const email = createUserDto.email.trim().toLowerCase();

    const userByEmail = await this.userRepository.findOne({
      where: {
        email: email,
      },
    });

    if (userByEmail) {
      return { success: false };
    }

    if (createUserDto.phoneNumber) {
      const userByPhoneNumber = await this.userRepository.findOne({
        where: {
          phoneNumber: createUserDto.phoneNumber.trim(),
        },
      });

      if (userByPhoneNumber) {
        return {
          success: false,
          code: 'PHONE_NUMBER_ALREADY_EXISTS',
        };
      }
    }

    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const creditBalanceRepository =
        manager.getRepository(CreditBalanceEntity);
      const registrationSourceRepository = manager.getRepository(
        RegistrationSourceEntity,
      );

      const registrationSource = await registrationSourceRepository.findOne({
        where: {
          id: createUserDto.registrationSourceId,
          isActive: true,
        },
      });

      if (!registrationSource) {
        throw new BadRequestException('Invalid registration source');
      }

      if (
        registrationSource.isOther &&
        !createUserDto.registrationSourceOther?.trim()
      ) {
        throw new BadRequestException(
          'Registration source explanation is required',
        );
      }

      const hashedPassword = await this.passwordHashService.hashPassword(
        createUserDto.password,
      );

      const {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        registrationSourceId: _registrationSourceId,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        registrationSourceOther: _registrationSourceOther,
        ...userData
      } = createUserDto;

      const newUser = userRepository.create({
        ...userData,
        email,
        password: hashedPassword,
        shoeSize: createUserDto.hasOwnSkates ? null : createUserDto.shoeSize,
        registrationSource,
        registrationSourceOther: registrationSource.isOther
          ? createUserDto.registrationSourceOther!.trim()
          : null,
      });

      const savedUser = await userRepository.save(newUser);

      await creditBalanceRepository.save({
        userId: savedUser.id,
        credits: 0,
      });

      await this.sendVerificationEmail(savedUser, manager);

      return { success: true };
    });
  }

  async verifyEmail(token: string): Promise<ActionResponse> {
    const emailVerification = await this.emailVerificationRepository.findOne({
      where: {
        tokenHashed: createHash('sha256').update(token).digest('hex'),
        tokenValid: true,
        tokenUsed: false,
      },
    });

    if (!emailVerification) {
      return {
        success: false,
        code: VerifyEmailResult.VERIFICATION_TOKEN_INVALID,
      };
    }

    if (emailVerification.expiresAt < new Date()) {
      return {
        success: false,
        code: VerifyEmailResult.VERIFICATION_TOKEN_EXPIRED,
      };
    }

    return this.dataSource.transaction(async (manager) => {
      const verificationRepository = manager.getRepository(
        EmailVerificationEntity,
      );
      const userRepository = manager.getRepository(UserEntity);

      await verificationRepository.update(
        { id: emailVerification.id },
        { tokenUsed: true, tokenValid: false },
      );

      await userRepository.update(
        { id: emailVerification.userId },
        { emailVerified: true },
      );

      return {
        success: true,
        code: VerifyEmailResult.EMAIL_VERIFIED,
      };
    });
  }

  async resendVerificationEmail(userId: number): Promise<ActionResponse> {
    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const emailVerificationRepository = manager.getRepository(
        EmailVerificationEntity,
      );

      const user = await userRepository.findOne({
        where: {
          id: userId,
        },
      });

      if (!user) {
        return { success: false };
      }

      if (user.emailVerified) {
        return { success: true };
      }

      await emailVerificationRepository.update(
        {
          userId: user.id,
          tokenValid: true,
        },
        {
          tokenValid: false,
        },
      );

      await this.sendVerificationEmail(user, manager);

      return { success: true };
    });
  }

  private async sendVerificationEmail(
    user: UserEntity,
    manager: EntityManager,
  ): Promise<void> {
    const emailVerificationRepository = manager.getRepository(
      EmailVerificationEntity,
    );

    const token = randomBytes(32).toString('hex');
    const tokenHashed = createHash('sha256').update(token).digest('hex');

    // Token expires in 1 day.
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await emailVerificationRepository.save({
      userId: user.id,
      tokenHashed,
      expiresAt,
    });

    const verificationUrl = `${FRONTEND_URL}/verify-email/${token}`;

    await this.mailService.sendEmail(
      user.email,
      'Email verification',
      'email-verification',
      {
        name: user.firstName,
        verificationUrl,
        appName: APP_NAME,
      },
    );
  }

  async getById(id: number): Promise<UserEntity> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new HttpException(
        'User does not exist',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    return user;
  }

  async getUsersByIds(userIds: number[]): Promise<UserEntity[]> {
    if (userIds.length === 0) {
      return [];
    }

    return this.userRepository.find({
      where: { id: In(userIds) },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        middleName: true,
        hasOwnSkates: true,
        shoeSize: true,
        preferredLocale: true,
      },
    });
  }

  async updateUser(
    userId: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    const user = await this.getById(userId);
    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
  }

  async updateCurrentUserPreferredLocale(
    userId: number,
    locale: Locale,
  ): Promise<ActionResponse> {
    const user = await this.getById(userId);
    user.preferredLocale = locale;
    const result = await this.userRepository.save(user);

    return { success: !!result };
  }

  async loginUser(loginUserDto: LoginUserDto): Promise<UserEntity> {
    const email = loginUserDto.email.trim().toLowerCase();

    const result = await this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);

      const userByEmail = await userRepository.findOne({
        where: { email },
        select: {
          id: true,
          email: true,
          password: true,
          firstName: true,
          lastName: true,
          middleName: true,
          failedLoginAttempts: true,
          failedLoginAttemptsStartedAt: true,
          loginLockedUntil: true,
          tokenVersion: true,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!userByEmail) {
        return { kind: 'invalid' as const };
      }

      if (
        userByEmail.loginLockedUntil &&
        userByEmail.loginLockedUntil > new Date()
      ) {
        return { kind: 'locked' as const };
      }

      const isPasswordCorrect = await this.passwordHashService.verifyPassword(
        loginUserDto.password,
        userByEmail.password,
      );

      if (!isPasswordCorrect) {
        const now = new Date();

        const attemptsWindowExpired =
          !userByEmail.failedLoginAttemptsStartedAt ||
          now.getTime() - userByEmail.failedLoginAttemptsStartedAt.getTime() >
            15 * 60 * 1000;

        if (attemptsWindowExpired) {
          userByEmail.failedLoginAttempts = 0;
          userByEmail.failedLoginAttemptsStartedAt = now;
        }

        userByEmail.failedLoginAttempts += 1;

        if (userByEmail.failedLoginAttempts >= 5) {
          userByEmail.loginLockedUntil = new Date(
            now.getTime() + 15 * 60 * 1000,
          );
          userByEmail.failedLoginAttempts = 0;
          userByEmail.failedLoginAttemptsStartedAt = null;
        }

        await userRepository.save(userByEmail);

        return { kind: 'invalid' as const };
      }

      if (
        userByEmail.failedLoginAttempts > 0 ||
        userByEmail.loginLockedUntil !== null ||
        userByEmail.failedLoginAttemptsStartedAt !== null
      ) {
        userByEmail.failedLoginAttempts = 0;
        userByEmail.loginLockedUntil = null;
        userByEmail.failedLoginAttemptsStartedAt = null;

        await userRepository.save(userByEmail);
      }

      return { kind: 'success' as const, user: userByEmail };
    });

    if (result.kind === 'locked') {
      throw new HttpException(
        'Too many failed login attempts. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (result.kind === 'invalid') {
      throw new HttpException(
        'Login credentials are incorrect',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    return result.user;
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ActionResponse> {
    const email = forgotPasswordDto.email.trim().toLowerCase();

    const user = await this.userRepository.findOne({
      where: {
        email,
      },
    });

    if (!user) {
      return { success: true };
    }

    await this.resetPasswordTokenRepository.update(
      {
        userId: user.id,
        tokenValid: true,
      },
      {
        tokenValid: false,
      },
    );

    const token = randomBytes(32).toString('hex');
    const tokenHashed = createHash('sha256').update(token).digest('hex');

    // Token expires in 1 hour.
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.resetPasswordTokenRepository.save({
      userId: user.id,
      tokenHashed,
      expiresAt,
    });

    const resetUrl = `${FRONTEND_URL}/reset-password/${token}`;

    await this.mailService.sendEmail(
      user.email,
      'Reset password',
      'reset-password',
      {
        name: user.firstName,
        resetUrl,
      },
    );

    return { success: true };
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<ActionResponse> {
    const { token, password } = resetPasswordDto;

    await this.passwordPolicyService.validatePassword(password);

    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const resetTokenRepository = manager.getRepository(
        ResetPasswordTokenEntity,
      );
      const refreshSessionRepository =
        manager.getRepository(RefreshSessionEntity);

      const resetPasswordToken = await resetTokenRepository.findOne({
        where: {
          tokenHashed: createHash('sha256').update(token).digest('hex'),
          tokenUsed: false,
          tokenValid: true,
          expiresAt: MoreThanOrEqual(new Date()),
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!resetPasswordToken) {
        return { success: false };
      }

      const user = await userRepository.findOne({
        where: { id: resetPasswordToken.userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        return { success: false };
      }

      user.password = await this.passwordHashService.hashPassword(password);
      user.tokenVersion++;

      await userRepository.save(user);

      await refreshSessionRepository.update(
        {
          userId: user.id,
          revokedAt: IsNull(),
        },
        {
          revokedAt: new Date(),
        },
      );

      await resetTokenRepository.update(
        { id: resetPasswordToken.id },
        {
          tokenUsed: true,
          tokenValid: false,
        },
      );

      return { success: true };
    });
  }

  async changePassword(
    userId: number,
    changePasswordDto: ChangePasswordDto,
  ): Promise<ActionResponse> {
    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const refreshSessionRepository =
        manager.getRepository(RefreshSessionEntity);

      const user = await userRepository.findOne({
        where: { id: userId },
        select: {
          id: true,
          password: true,
          tokenVersion: true,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        throw new UnauthorizedException();
      }

      const isCurrentPasswordCorrect =
        await this.passwordHashService.verifyPassword(
          changePasswordDto.currentPassword,
          user.password,
        );

      if (!isCurrentPasswordCorrect) {
        throw new UnauthorizedException({
          code: ChangePasswordError.CURRENT_PASSWORD_INCORRECT,
        });
      }

      await this.passwordPolicyService.validatePassword(
        changePasswordDto.newPassword,
      );

      user.password = await this.passwordHashService.hashPassword(
        changePasswordDto.newPassword,
      );

      user.tokenVersion++;

      await userRepository.save(user);

      await refreshSessionRepository.update(
        {
          userId,
          revokedAt: IsNull(),
        },
        {
          revokedAt: new Date(),
        },
      );

      return { success: true };
    });
  }

  generateJwt(user: UserEntity): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
        tokenVersion: user.tokenVersion,
      },
      JWT_SECRET,
      { expiresIn: '15m', algorithm: 'HS256' },
    );
  }

  mapToUserType(user: UserEntity): UserType {
    return {
      id: user.id,
      email: user.email,
      image: user.image,
      firstName: user.firstName,
      lastName: user.lastName,
      middleName: user.middleName,
      nickName: user.nickName,
      phoneNumber: user.phoneNumber,
      birthDate: user.birthDate,
      hasOwnSkates: user.hasOwnSkates,
      shoeSize: user.shoeSize,
      role: user.role,
      emailVerified: user.emailVerified,
      preferredLocale: user.preferredLocale,
    };
  }
}
