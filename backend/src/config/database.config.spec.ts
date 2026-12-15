import { describe, expect, it } from '@jest/globals';

import { getDatabaseConfig } from './database.config.js';

describe('getDatabaseConfig', () => {
  const validEnv = {
    DB_HOST: 'localhost',
    DB_PORT: '3306',
    DB_USERNAME: 'testuser',
    DB_PASSWORD: 'testpassword',
    DB_DATABASE: 'testdb',
  };

  it('returns a valid database configuration', () => {
    expect(getDatabaseConfig(validEnv)).toEqual({
      host: 'localhost',
      port: 3306,
      username: 'testuser',
      password: 'testpassword',
      database: 'testdb',
    });
  });

  it('allows an empty database password', () => {
    const env = { ...validEnv, DB_PASSWORD: '' };

    expect(getDatabaseConfig(env).password).toBe('');
  });

  it.each(['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_DATABASE'])(
    'rejects a missing %s',
    (name) => {
      const env = { ...validEnv };
      delete env[name as keyof typeof env];

      expect(() => getDatabaseConfig(env)).toThrow(
        `${name} environment variable is required`,
      );
    },
  );

  it.each(['abc', '3306.5', '-1', '0', '65536', '0x50'])(
    'rejects invalid DB_PORT value "%s"',
    (port) => {
      const env = { ...validEnv, DB_PORT: port };

      expect(() => getDatabaseConfig(env)).toThrow(
        'DB_PORT must be an integer between 1 and 65535',
      );
    },
  );

  it.each(['', ' '])('rejects an empty DB_PORT value "%s"', (port) => {
    const env = { ...validEnv, DB_PORT: port };

    expect(() => getDatabaseConfig(env)).toThrow(
      'DB_PORT environment variable is required',
    );
  });

  it('trims whitespace from required string values', () => {
    const env = {
      ...validEnv,
      DB_HOST: ' localhost ',
      DB_USERNAME: ' testuser ',
      DB_DATABASE: ' testdb ',
      DB_PORT: ' 3306 ',
    };

    expect(getDatabaseConfig(env)).toEqual({
      host: 'localhost',
      port: 3306,
      username: 'testuser',
      password: 'testpassword',
      database: 'testdb',
    });
  });
});
