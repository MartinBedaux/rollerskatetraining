import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, LessThanOrEqual, Not, Repository } from 'typeorm';
import { RefreshSessionEntity } from '../entities/refresh-session.entity.js';
import { RefreshSessionTokenEntity } from '../entities/refresh-session-token.entity.js';
import {
  REFRESH_SESSION_TIMEOUTS,
  REFRESH_TOKEN_ENCRYPTION_KEY,
} from '#app/config/app.config.js';
import {
  randomBytes,
  createHash,
  createCipheriv,
  createDecipheriv,
} from 'node:crypto';

const REFRESH_TOKEN_GRACE_PERIOD_MS = 10 * 1000;

@Injectable()
export class RefreshSessionService {
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(RefreshSessionEntity)
    private readonly refreshSessionRepository: Repository<RefreshSessionEntity>,

    @InjectRepository(RefreshSessionTokenEntity)
    private readonly refreshSessionTokenRepository: Repository<RefreshSessionTokenEntity>,
  ) {
    this.encryptionKey = REFRESH_TOKEN_ENCRYPTION_KEY;
  }

  private generateRefreshToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private encryptRefreshToken(token: string): string {
    const key = this.encryptionKey;

    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);

    const encrypted = Buffer.concat([
      cipher.update(token, 'utf8'),
      cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  }

  private decryptRefreshToken(encryptedToken: string): string {
    const key = this.encryptionKey;

    const payload = Buffer.from(encryptedToken, 'base64');

    if (payload.length < 29) {
      throw new Error('Invalid encrypted refresh token');
    }

    const iv = payload.subarray(0, 12);
    const authTag = payload.subarray(12, 28);
    const encrypted = payload.subarray(28);

    const decipher = createDecipheriv('aes-256-gcm', key, iv);

    decipher.setAuthTag(authTag);

    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString('utf8');
  }

  async createSession(
    userId: number,
    metadata: {
      userAgent?: string;
      ipAddress?: string;
    },
  ): Promise<{ refreshToken: string }> {
    const refreshToken = this.generateRefreshToken();
    const tokenHashed = this.hashRefreshToken(refreshToken);
    const tokenFamily = randomBytes(32).toString('hex');

    const now = new Date();
    const { idleTimeoutMs } = REFRESH_SESSION_TIMEOUTS;
    const expiresAt = new Date(now.getTime() + idleTimeoutMs);

    await this.dataSource.transaction(async (manager) => {
      const sessionRepository = manager.getRepository(RefreshSessionEntity);
      const tokenRepository = manager.getRepository(RefreshSessionTokenEntity);

      const session = await sessionRepository.save(
        sessionRepository.create({
          userId,
          tokenFamily,
          expiresAt,
          lastUsedAt: null,
          revokedAt: null,
          userAgent: metadata.userAgent ?? null,
          ipAddress: metadata.ipAddress ?? null,
        }),
      );

      await tokenRepository.save(
        tokenRepository.create({
          sessionId: session.id,
          tokenHashed,
          expiresAt,
          usedAt: null,
          replacedByTokenId: null,
        }),
      );
    });

    return { refreshToken };
  }

  async rotateRefreshToken(
    refreshToken: string,
  ): Promise<{ refreshToken: string; userId: number; expiresAt: Date }> {
    if (!refreshToken) {
      console.warn('[AUTH_REFRESH] service_missing_token');
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = this.hashRefreshToken(refreshToken);

    const result = await this.dataSource.transaction(async (manager) => {
      const tokenRepository = manager.getRepository(RefreshSessionTokenEntity);
      const sessionRepository = manager.getRepository(RefreshSessionEntity);

      const token = await tokenRepository.findOne({
        where: { tokenHashed: tokenHash },
        lock: { mode: 'pessimistic_write' },
      });

      if (!token) {
        console.warn('[AUTH_REFRESH] service_token_not_found');
        return { status: 'invalid' as const };
      }

      const session = await sessionRepository.findOne({
        where: { id: token.sessionId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session) {
        console.warn('[AUTH_REFRESH] service_session_not_found');
        return { status: 'invalid' as const };
      }

      const now = new Date();

      const { idleTimeoutMs, absoluteTimeoutMs } = REFRESH_SESSION_TIMEOUTS;

      const absoluteExpiresAt = new Date(
        session.createdAt.getTime() + absoluteTimeoutMs,
      );

      if (
        session.revokedAt ||
        session.expiresAt <= now ||
        absoluteExpiresAt <= now
      ) {
        console.warn('[AUTH_REFRESH] service_session_invalid', {
          revoked: Boolean(session.revokedAt),
          expired: session.expiresAt <= now,
        });

        return { status: 'invalid' as const };
      }

      if (token.usedAt) {
        let currentToken = token;
        let replacementToken: string | null = null;
        let replacementExpiresAt: Date | null = null;

        while (currentToken.usedAt) {
          const timeSinceUsed = now.getTime() - currentToken.usedAt.getTime();

          if (
            timeSinceUsed < 0 ||
            timeSinceUsed > REFRESH_TOKEN_GRACE_PERIOD_MS ||
            !currentToken.replacedByTokenId ||
            !currentToken.replacementTokenEncrypted
          ) {
            break;
          }

          const nextToken = await tokenRepository.findOne({
            where: {
              id: currentToken.replacedByTokenId,
              sessionId: session.id,
            },
            lock: { mode: 'pessimistic_write' },
          });

          if (!nextToken || nextToken.expiresAt <= now) {
            break;
          }

          if (!nextToken.usedAt) {
            replacementToken = this.decryptRefreshToken(
              currentToken.replacementTokenEncrypted,
            );
            replacementExpiresAt = nextToken.expiresAt;
            break;
          }

          currentToken = nextToken;
        }

        if (replacementToken && replacementExpiresAt) {
          console.info('[AUTH_REFRESH] service_grace_period_success');
          return {
            status: 'success' as const,
            refreshToken: replacementToken,
            userId: session.userId,
            expiresAt: replacementExpiresAt,
          };
        }

        console.warn('[AUTH_REFRESH] service_token_reuse_detected');

        session.revokedAt = now;
        await sessionRepository.save(session);

        return { status: 'reuse' as const };
      }

      if (token.expiresAt <= now) {
        console.warn('[AUTH_REFRESH] service_token_expired');
        return { status: 'invalid' as const };
      }

      const newRefreshToken = this.generateRefreshToken();
      const newTokenHash = this.hashRefreshToken(newRefreshToken);

      const newExpiresAt = new Date(
        Math.min(now.getTime() + idleTimeoutMs, absoluteExpiresAt.getTime()),
      );

      const newToken = await tokenRepository.save(
        tokenRepository.create({
          sessionId: session.id,
          tokenHashed: newTokenHash,
          expiresAt: newExpiresAt,
          usedAt: null,
          replacedByTokenId: null,
          replacementTokenEncrypted: null,
        }),
      );

      token.usedAt = now;
      token.replacedByTokenId = newToken.id;
      token.replacementTokenEncrypted =
        this.encryptRefreshToken(newRefreshToken);

      await tokenRepository.save(token);

      session.lastUsedAt = now;
      session.expiresAt = newExpiresAt;
      await sessionRepository.save(session);

      console.info('[AUTH_REFRESH] service_rotation_success');

      return {
        status: 'success' as const,
        refreshToken: newRefreshToken,
        userId: session.userId,
        expiresAt: newExpiresAt,
      };
    });

    if (result.status !== 'success') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      refreshToken: result.refreshToken,
      userId: result.userId,
      expiresAt: result.expiresAt,
    };
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async cleanupExpiredReplacementTokens(): Promise<void> {
    const cutoff = new Date(Date.now() - REFRESH_TOKEN_GRACE_PERIOD_MS);

    await this.refreshSessionTokenRepository.update(
      {
        usedAt: LessThanOrEqual(cutoff),
        replacementTokenEncrypted: Not(IsNull()),
      },
      {
        replacementTokenEncrypted: null,
      },
    );
  }

  async revokeSession(sessionId: number, userId: number): Promise<void> {
    await this.refreshSessionRepository.update(
      {
        id: sessionId,
        userId,
        revokedAt: IsNull(),
      },
      {
        revokedAt: new Date(),
      },
    );
  }

  async revokeSessionByToken(refreshToken: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    const tokenHash = this.hashRefreshToken(refreshToken);

    await this.dataSource.transaction(async (manager) => {
      const tokenRepository = manager.getRepository(RefreshSessionTokenEntity);
      const sessionRepository = manager.getRepository(RefreshSessionEntity);

      const token = await tokenRepository.findOne({
        where: { tokenHashed: tokenHash },
        lock: { mode: 'pessimistic_write' },
      });

      if (!token) {
        return;
      }

      const session = await sessionRepository.findOne({
        where: { id: token.sessionId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session || session.revokedAt) {
        return;
      }

      session.revokedAt = new Date();
      await sessionRepository.save(session);
    });
  }

  async revokeAllUserSessions(userId: number): Promise<void> {
    await this.refreshSessionRepository.update(
      {
        userId,
        revokedAt: IsNull(),
      },
      {
        revokedAt: new Date(),
      },
    );
  }
}
