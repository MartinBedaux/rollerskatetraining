import { describe, expect, it } from '@jest/globals';

import { getJwtSecret } from './jwt.config.js';

describe('getJwtSecret', () => {
  it('returns a valid JWT secret', () => {
    const secret = 'a'.repeat(32);

    expect(getJwtSecret({ JWT_SECRET: secret })).toBe(secret);
  });

  it('rejects a missing JWT_SECRET', () => {
    expect(() => getJwtSecret({})).toThrow(
      'JWT_SECRET environment variable is required',
    );
  });

  it('rejects an empty JWT_SECRET', () => {
    expect(() => getJwtSecret({ JWT_SECRET: '' })).toThrow(
      'JWT_SECRET environment variable is required',
    );
  });

  it('rejects a whitespace-only JWT_SECRET', () => {
    expect(() => getJwtSecret({ JWT_SECRET: '   ' })).toThrow(
      'JWT_SECRET environment variable is required',
    );
  });

  it('rejects a JWT_SECRET shorter than 32 bytes', () => {
    expect(() => getJwtSecret({ JWT_SECRET: 'a'.repeat(31) })).toThrow(
      'JWT_SECRET must be at least 32 bytes long',
    );
  });

  it('accepts a JWT_SECRET of exactly 32 bytes', () => {
    const secret = 'a'.repeat(32);

    expect(getJwtSecret({ JWT_SECRET: secret })).toBe(secret);
  });

  it('checks UTF-8 byte length rather than character count', () => {
    const secret = '€'.repeat(10);

    expect(() => getJwtSecret({ JWT_SECRET: secret })).toThrow(
      'JWT_SECRET must be at least 32 bytes long',
    );
  });
});
