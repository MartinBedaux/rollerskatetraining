import { jest } from '@jest/globals';
// import { createHash } from 'crypto';
import type { DataSource, Repository, UpdateResult } from 'typeorm';
import type { MailService } from '../mail/mail.service.js';

import { UserService } from './user.service.js';
import { UserEntity } from './entities/user.entity.js';
import { ResetPasswordTokenEntity } from './entities/reset-password-token.entity.js';
import type { EmailVerificationEntity } from './entities/email-verification.entity.js';
import type { PasswordPolicyService } from './password/password-policy.service.js';
import type { PasswordHashService } from './password/password-hash.service.js';
import { RefreshSessionEntity } from './entities/refresh-session.entity.js';

describe('UserService - resetPassword', () => {
  const user = {
    id: 1,
    password: 'old-hash',
    tokenVersion: 0,
  } as UserEntity;

  const resetPasswordToken = {
    id: 42,
    userId: 1,
  } as ResetPasswordTokenEntity;

  const userRepositoryMock = {
    findOne: jest.fn<() => Promise<UserEntity | null>>(),
    save: jest.fn<() => Promise<UserEntity>>(),
  };

  const resetPasswordTokenRepositoryMock = {
    findOne: jest.fn<() => Promise<ResetPasswordTokenEntity | null>>(),
    update: jest.fn<() => Promise<UpdateResult>>(),
  };

  const refreshSessionRepositoryMock = {
    update: jest.fn<() => Promise<UpdateResult>>(),
  };

  const passwordPolicyMock = {
    validatePassword: jest.fn<() => Promise<void>>(),
  };

  const passwordHashMock = {
    hashPassword: jest.fn<() => Promise<string>>(),
  };

  const dataSourceMock = {
    transaction: jest.fn(
      async <T>(
        callback: (manager: {
          getRepository: (entity: unknown) => unknown;
        }) => Promise<T>,
      ): Promise<T> =>
        callback({
          getRepository: jest.fn((entity: unknown) => {
            if (entity === UserEntity) {
              return userRepositoryMock;
            }

            if (entity === ResetPasswordTokenEntity) {
              return resetPasswordTokenRepositoryMock;
            }

            if (entity === RefreshSessionEntity) {
              return refreshSessionRepositoryMock;
            }

            throw new Error('Unexpected entity in transaction');
          }),
        }),
    ),
  };

  let userService: UserService;

  beforeEach(() => {
    jest.clearAllMocks();

    user.password = 'old-hash';
    user.tokenVersion = 0;

    resetPasswordTokenRepositoryMock.findOne.mockResolvedValue(
      resetPasswordToken,
    );

    userRepositoryMock.findOne.mockResolvedValue(user);
    userRepositoryMock.save.mockResolvedValue(user);

    resetPasswordTokenRepositoryMock.update.mockResolvedValue(
      {} as UpdateResult,
    );

    refreshSessionRepositoryMock.update.mockResolvedValue({} as UpdateResult);

    passwordPolicyMock.validatePassword.mockResolvedValue(undefined);
    passwordHashMock.hashPassword.mockResolvedValue('new-hash');

    userService = new UserService(
      dataSourceMock as unknown as DataSource,
      userRepositoryMock as unknown as Repository<UserEntity>,
      resetPasswordTokenRepositoryMock as unknown as Repository<ResetPasswordTokenEntity>,
      {} as Repository<EmailVerificationEntity>,
      {} as MailService,
      passwordPolicyMock as unknown as PasswordPolicyService,
      passwordHashMock as unknown as PasswordHashService,
    );
  });

  it('should update the password, increment tokenVersion and invalidate the reset token', async () => {
    const token = 'valid-reset-token';
    const password = 'new-secure-password';

    const result = await userService.resetPassword({
      token,
      password,
    });

    expect(result).toEqual({ success: true });

    expect(passwordPolicyMock.validatePassword).toHaveBeenCalledWith(password);

    expect(passwordHashMock.hashPassword).toHaveBeenCalledWith(password);

    expect(user.password).toBe('new-hash');
    expect(user.tokenVersion).toBe(1);

    expect(userRepositoryMock.save).toHaveBeenCalledWith(user);

    expect(resetPasswordTokenRepositoryMock.update).toHaveBeenCalledWith(
      { id: resetPasswordToken.id },
      {
        tokenUsed: true,
        tokenValid: false,
      },
    );
  });
});
