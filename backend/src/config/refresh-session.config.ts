const DEFAULT_IDLE_TIMEOUT_DAYS = 30;
const DEFAULT_ABSOLUTE_TIMEOUT_DAYS = 90;

export function getRefreshTokenEncryptionKey(
  env: NodeJS.ProcessEnv = process.env,
): Buffer {
  const encodedKey = env.REFRESH_TOKEN_ENCRYPTION_KEY ?? '';
  const encryptionKey = Buffer.from(encodedKey, 'base64');

  if (
    encryptionKey.length !== 32 ||
    encryptionKey.toString('base64') !== encodedKey
  ) {
    throw new Error(
      'REFRESH_TOKEN_ENCRYPTION_KEY must be a valid Base64-encoded 32-byte key',
    );
  }

  return encryptionKey;
}

function readPositiveInteger(
  name: string,
  defaultValue: number,
  env: NodeJS.ProcessEnv,
): number {
  const rawValue = env[name];

  if (rawValue === undefined || rawValue.trim() === '') {
    return defaultValue;
  }

  if (!/^\d+$/.test(rawValue.trim())) {
    throw new Error(
      `Invalid environment variable ${name}: expected a positive integer`,
    );
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(
      `Invalid environment variable ${name}: expected a positive integer`,
    );
  }

  return value;
}

export function getRefreshSessionTimeouts(
  env: NodeJS.ProcessEnv = process.env,
) {
  const idleTimeoutDays = readPositiveInteger(
    'REFRESH_SESSION_IDLE_TIMEOUT_DAYS',
    DEFAULT_IDLE_TIMEOUT_DAYS,
    env,
  );

  const absoluteTimeoutDays = readPositiveInteger(
    'REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS',
    DEFAULT_ABSOLUTE_TIMEOUT_DAYS,
    env,
  );

  if (absoluteTimeoutDays < idleTimeoutDays) {
    throw new Error(
      'REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS must be greater than or equal to REFRESH_SESSION_IDLE_TIMEOUT_DAYS',
    );
  }

  return {
    idleTimeoutMs: idleTimeoutDays * 24 * 60 * 60 * 1000,
    absoluteTimeoutMs: absoluteTimeoutDays * 24 * 60 * 60 * 1000,
  };
}
