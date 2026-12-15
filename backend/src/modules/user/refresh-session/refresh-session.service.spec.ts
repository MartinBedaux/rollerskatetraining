import { jest } from '@jest/globals';
import { UnauthorizedException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import type { RefreshSessionEntity } from '../entities/refresh-session.entity.js';
import { RefreshSessionTokenEntity } from '../entities/refresh-session-token.entity.js';

jest.unstable_mockModule('#app/config/app.config.js', () => ({
  REFRESH_TOKEN_ENCRYPTION_KEY: Buffer.alloc(32),
  REFRESH_SESSION_TIMEOUTS: {
    idleTimeoutMs: 30 * 24 * 60 * 60 * 1000,
    absoluteTimeoutMs: 90 * 24 * 60 * 60 * 1000,
  },
}));

const { RefreshSessionService } = await import('./refresh-session.service.js');

describe('RefreshSessionService', () => {
  let service: InstanceType<typeof RefreshSessionService>;

  const tokenRepository = {
    findOne:
      jest.fn<() => Promise<Partial<RefreshSessionTokenEntity> | null>>(),
    create: jest.fn((entity: Partial<RefreshSessionTokenEntity>) => entity),
    save: jest.fn((entity: Partial<RefreshSessionTokenEntity>) => ({
      ...entity,
      id: 2,
    })),
  };

  const sessionRepository = {
    findOne:
      jest.fn<
        () => Promise<Pick<
          RefreshSessionEntity,
          'id' | 'userId' | 'createdAt' | 'expiresAt' | 'revokedAt'
        > | null>
      >(),
    save: jest.fn(),
  };

  const manager = {
    getRepository: jest.fn((entity) =>
      entity === RefreshSessionTokenEntity
        ? tokenRepository
        : sessionRepository,
    ),
  };

  const dataSource = {
    transaction: jest.fn(
      async <T>(
        callback: (entityManager: typeof manager) => Promise<T>,
      ): Promise<T> => callback(manager),
    ),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    service = new RefreshSessionService(
      dataSource as unknown as DataSource,
      sessionRepository as unknown as Repository<RefreshSessionEntity>,
      tokenRepository as unknown as Repository<RefreshSessionTokenEntity>,
    );
  });

  describe('rotateRefreshToken', () => {
    it('returns the latest replacement token when an earlier token is reused within the grace period', async () => {
      const now = Date.now();

      const encrypt = (token: string): string =>
        service['encryptRefreshToken'](token);

      const hash = (token: string): string =>
        service['hashRefreshToken'](token);

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: hash('token-A'),
        usedAt: new Date(now - 8000),
        expiresAt: new Date(now + 60000),
        replacedByTokenId: 2,
        replacementTokenEncrypted: encrypt('token-B'),
      };

      const tokenB = {
        id: 2,
        sessionId: 10,
        usedAt: new Date(now - 4000),
        expiresAt: new Date(now + 60000),
        replacedByTokenId: 3,
        replacementTokenEncrypted: encrypt('token-C'),
      };

      const tokenC = {
        id: 3,
        sessionId: 10,
        usedAt: null,
        expiresAt: new Date(now + 60000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);

      tokenRepository.findOne
        .mockResolvedValueOnce(tokenA)
        .mockResolvedValueOnce(tokenB)
        .mockResolvedValueOnce(tokenC);

      const result = await service.rotateRefreshToken('token-A');

      expect(result).toEqual({
        refreshToken: 'token-C',
        userId: 42,
        expiresAt: tokenC.expiresAt,
      });

      expect(tokenRepository.findOne).toHaveBeenCalledTimes(3);
      expect(sessionRepository.save).not.toHaveBeenCalled();
      expect(session.revokedAt).toBeNull();
    });

    it('revokes the session when a used refresh token is reused outside the grace period', async () => {
      const now = Date.now();

      const hash = (token: string): string =>
        service['hashRefreshToken'](token);

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: hash('token-A'),
        usedAt: new Date(now - 11000),
        expiresAt: new Date(now + 60000),
        replacedByTokenId: 2,
        replacementTokenEncrypted: 'encrypted-token',
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(session.revokedAt).toBeInstanceOf(Date);
      expect(sessionRepository.save).toHaveBeenCalledWith(session);
    });

    it('revokes the session when the replacement token is missing during the grace period', async () => {
      const now = Date.now();

      const hash = (token: string): string =>
        service['hashRefreshToken'](token);

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: hash('token-A'),
        usedAt: new Date(now - 5000),
        expiresAt: new Date(now + 60000),
        replacedByTokenId: 2,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(session.revokedAt).toBeInstanceOf(Date);
      expect(sessionRepository.save).toHaveBeenCalledWith(session);
    });

    it('revokes the session when the replacement token belongs to another session', async () => {
      const now = Date.now();

      const hash = (token: string): string =>
        service['hashRefreshToken'](token);

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: hash('token-A'),
        usedAt: new Date(now - 5000),
        expiresAt: new Date(now + 60000),
        replacedByTokenId: 2,
        replacementTokenEncrypted: 'encrypted-token-B',
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne
        .mockResolvedValueOnce(tokenA)
        .mockResolvedValueOnce(null);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tokenRepository.findOne).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 2,
            sessionId: 10,
          },
        }),
      );

      expect(session.revokedAt).toBeInstanceOf(Date);
      expect(sessionRepository.save).toHaveBeenCalledWith(session);
    });

    it('rotates a valid unused refresh token', async () => {
      const now = Date.now();

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: service['hashRefreshToken']('token-A'),
        usedAt: null,
        expiresAt: new Date(now + 60000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
        lastUsedAt: null,
      };

      const newToken = {
        id: 2,
        sessionId: 10,
      };

      sessionRepository.findOne.mockResolvedValue(session);

      tokenRepository.findOne.mockResolvedValue(tokenA);

      tokenRepository.save.mockImplementation((token) => ({
        ...token,
        id: token.id ?? newToken.id,
      }));

      const result = await service.rotateRefreshToken('token-A');

      expect(result.userId).toBe(42);
      expect(result.refreshToken).toBeDefined();
      expect(result.refreshToken).not.toBe('token-A');
      expect(result.expiresAt).toEqual(session.expiresAt);

      expect(tokenA.usedAt).toBeInstanceOf(Date);
      expect(tokenA.replacedByTokenId).toBe(2);
      expect(tokenA.replacementTokenEncrypted).toBeTruthy();

      expect(session.lastUsedAt).toBeInstanceOf(Date);
      expect(session.expiresAt.getTime()).toBeGreaterThan(now);

      expect(tokenRepository.save).toHaveBeenCalledTimes(2);
      expect(sessionRepository.save).toHaveBeenCalledWith(session);
    });

    it('rejects a refresh token when the session has been revoked', async () => {
      const now = Date.now();

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: service['hashRefreshToken']('token-A'),
        usedAt: null,
        expiresAt: new Date(now + 60000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: new Date(now - 1000),
        lastUsedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tokenRepository.save).not.toHaveBeenCalled();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects a refresh token when the session has expired', async () => {
      const now = Date.now();

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: service['hashRefreshToken']('token-A'),
        usedAt: null,
        expiresAt: new Date(now + 60000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now - 1000),
        revokedAt: null,
        lastUsedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tokenRepository.save).not.toHaveBeenCalled();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects a refresh token when the session has exceeded its absolute lifetime', async () => {
      const now = Date.now();

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: service['hashRefreshToken']('token-A'),
        usedAt: null,
        expiresAt: new Date(now + 60000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 91 * 24 * 60 * 60 * 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
        lastUsedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tokenRepository.save).not.toHaveBeenCalled();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects an expired refresh token', async () => {
      const now = Date.now();

      const tokenA = {
        id: 1,
        sessionId: 10,
        tokenHashed: service['hashRefreshToken']('token-A'),
        usedAt: null,
        expiresAt: new Date(now - 1000),
        replacedByTokenId: null,
        replacementTokenEncrypted: null,
      };

      const session = {
        id: 10,
        userId: 42,
        createdAt: new Date(now - 1000),
        expiresAt: new Date(now + 60000),
        revokedAt: null,
        lastUsedAt: null,
      };

      sessionRepository.findOne.mockResolvedValue(session);
      tokenRepository.findOne.mockResolvedValue(tokenA);

      await expect(
        service.rotateRefreshToken('token-A'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tokenRepository.save).not.toHaveBeenCalled();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });

    it('rejects an unknown refresh token', async () => {
      tokenRepository.findOne.mockResolvedValue(null);

      await expect(
        service.rotateRefreshToken('unknown-token'),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(sessionRepository.findOne).not.toHaveBeenCalled();
      expect(tokenRepository.save).not.toHaveBeenCalled();
      expect(sessionRepository.save).not.toHaveBeenCalled();
    });
  });
});
