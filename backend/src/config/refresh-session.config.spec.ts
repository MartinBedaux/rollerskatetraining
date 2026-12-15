import { describe, expect, it } from '@jest/globals';
import {
  getRefreshSessionTimeouts,
  getRefreshTokenEncryptionKey,
} from './refresh-session.config.js';

describe('getRefreshTokenEncryptionKey', () => {
  it('returns a valid 32-byte encryption key', () => {
    const key = Buffer.alloc(32);
    const env = {
      REFRESH_TOKEN_ENCRYPTION_KEY: key.toString('base64'),
    };

    expect(getRefreshTokenEncryptionKey(env)).toEqual(key);
  });

  it('throws when the encryption key is missing', () => {
    expect(() => getRefreshTokenEncryptionKey({})).toThrow(
      'REFRESH_TOKEN_ENCRYPTION_KEY must be a valid Base64-encoded 32-byte key',
    );
  });

  it('throws when the encryption key has an invalid length', () => {
    const env = {
      REFRESH_TOKEN_ENCRYPTION_KEY: Buffer.alloc(16).toString('base64'),
    };

    expect(() => getRefreshTokenEncryptionKey(env)).toThrow(
      'REFRESH_TOKEN_ENCRYPTION_KEY must be a valid Base64-encoded 32-byte key',
    );
  });

  it('throws when the encryption key contains invalid Base64 characters', () => {
    const env = {
      REFRESH_TOKEN_ENCRYPTION_KEY: `${Buffer.alloc(32).toString('base64')}!`,
    };

    expect(() => getRefreshTokenEncryptionKey(env)).toThrow(
      'REFRESH_TOKEN_ENCRYPTION_KEY must be a valid Base64-encoded 32-byte key',
    );
  });
});

describe('getRefreshSessionTimeouts', () => {
  it('uses the default timeout values', () => {
    expect(getRefreshSessionTimeouts({})).toEqual({
      idleTimeoutMs: 30 * 24 * 60 * 60 * 1000,
      absoluteTimeoutMs: 90 * 24 * 60 * 60 * 1000,
    });
  });

  it('accepts custom positive integer timeout values', () => {
    expect(
      getRefreshSessionTimeouts({
        REFRESH_SESSION_IDLE_TIMEOUT_DAYS: '15',
        REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS: '60',
      }),
    ).toEqual({
      idleTimeoutMs: 15 * 24 * 60 * 60 * 1000,
      absoluteTimeoutMs: 60 * 24 * 60 * 60 * 1000,
    });
  });

  it('rejects a non-integer idle timeout', () => {
    expect(() =>
      getRefreshSessionTimeouts({
        REFRESH_SESSION_IDLE_TIMEOUT_DAYS: '1.5',
      }),
    ).toThrow('expected a positive integer');
  });

  it('rejects a non-integer absolute timeout', () => {
    expect(() =>
      getRefreshSessionTimeouts({
        REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS: '1e2',
      }),
    ).toThrow('expected a positive integer');
  });

  it('rejects zero or negative timeout values', () => {
    expect(() =>
      getRefreshSessionTimeouts({
        REFRESH_SESSION_IDLE_TIMEOUT_DAYS: '0',
      }),
    ).toThrow('expected a positive integer');
  });

  it('rejects an absolute timeout shorter than the idle timeout', () => {
    expect(() =>
      getRefreshSessionTimeouts({
        REFRESH_SESSION_IDLE_TIMEOUT_DAYS: '30',
        REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS: '20',
      }),
    ).toThrow(
      'REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS must be greater than or equal to REFRESH_SESSION_IDLE_TIMEOUT_DAYS',
    );
  });
});
