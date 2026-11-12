import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from '#app/modules/user/dto/create-user.dto.js';
import { UserEntity } from './entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  In,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '#app/config/app.config.js';
import { LoginUserDto } from '#app/modules/user/dto/login-user.dto.js';
import { compare, hash } from 'bcrypt';
import { UpdateUserDto } from '#app/modules/user/dto/update-user.dto.js';
import { CreditBalanceEntity } from '../credits/entities/credit-balance.entity.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { MailerService } from '@nestjs-modules/mailer';
import { ResetPasswordTokenEntity } from './entities/reset-password-token.entity.js';
import { createHash, randomBytes } from 'crypto';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { EmailVerificationEntity } from './entities/email-verification.entity.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { VerifyEmailResult } from './enums/verify-email-result.enum.js';
import { UserType } from '#app/types/user.types.js';
import { Locale } from '#app/common/types/locale.types.js';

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

    private readonly mailerService: MailerService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserEntity> {
    const userByEmail = await this.userRepository.findOne({
      where: {
        email: createUserDto.email,
      },
    });

    if (userByEmail) {
      throw new HttpException(
        'Email already exists',
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const creditBalanceRepository =
        manager.getRepository(CreditBalanceEntity);

      const newUser = userRepository.create({
        ...createUserDto,
        shoeSize: createUserDto.hasOwnSkates ? null : createUserDto.shoeSize,
      });

      const savedUser = await userRepository.save(newUser);

      await creditBalanceRepository.save({
        userId: savedUser.id,
        credits: 0,
      });

      await this.sendVerificationEmail(savedUser, manager);

      return savedUser;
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

    await this.emailVerificationRepository.update(
      { id: emailVerification.id },
      { tokenUsed: true, tokenValid: false },
    );

    await this.userRepository.update(
      { id: emailVerification.userId },
      { emailVerified: true },
    );

    return { success: true, code: VerifyEmailResult.EMAIL_VERIFIED };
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

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;

    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Email verification',
      template: 'email-verification',
      context: {
        name: user.firstName,
        verificationUrl,
        appName: process.env.APP_NAME,
      },
    });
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
    const userByEmail = await this.userRepository.findOne({
      where: {
        email: loginUserDto.email,
      },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
        middleName: true,
      },
    });
    const httpException = new HttpException(
      'Login credentals are incorrect',
      HttpStatus.UNPROCESSABLE_ENTITY,
    );

    if (!userByEmail) {
      throw httpException;
    }

    const isPasswordCorrect = await compare(
      loginUserDto.password,
      userByEmail.password,
    );
    if (!isPasswordCorrect) {
      throw httpException;
    }

    return userByEmail;
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ActionResponse> {
    const user = await this.userRepository.findOne({
      where: {
        email: forgotPasswordDto.email,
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

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    await this.mailerService.sendMail({
      to: user.email,
      from: process.env.SMTP_FROM,
      subject: 'Reset password',
      template: 'reset-password',
      context: {
        name: user.firstName,
        resetUrl,
      },
    });

    return { success: true };
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<ActionResponse> {
    const { token, password } = resetPasswordDto;

    const resetPasswordToken = await this.resetPasswordTokenRepository.findOne({
      where: {
        tokenHashed: createHash('sha256').update(token).digest('hex'),
        tokenUsed: false,
        tokenValid: true,
        expiresAt: MoreThanOrEqual(new Date()),
      },
    });

    if (!resetPasswordToken) {
      return { success: false };
    }

    const user = await this.userRepository.findOne({
      where: {
        id: resetPasswordToken.userId,
      },
    });

    if (!user) {
      return { success: false };
    }

    const hashedPassword = await hash(password, 10);
    user.password = hashedPassword;
    await this.userRepository.save(user);

    await this.resetPasswordTokenRepository.update(
      {
        id: resetPasswordToken.id,
      },
      {
        tokenUsed: true,
        tokenValid: false,
      },
    );

    return { success: true };
  }

  generateJwt(user: UserEntity): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName,
      },
      JWT_SECRET,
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
