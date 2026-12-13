const DEFAULT_IDLE_TIMEOUT_DAYS = 30;
const DEFAULT_ABSOLUTE_TIMEOUT_DAYS = 90;

function readPositiveInteger(name: string, defaultValue: number): number {
  const rawValue = process.env[name];

  if (rawValue === undefined || rawValue.trim() === '') {
    return defaultValue;
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(
      `Invalid environment variable ${name}: expected a positive integer`,
    );
  }

  return value;
}

export function getRefreshSessionTimeouts() {
  const idleTimeoutDays = readPositiveInteger(
    'REFRESH_SESSION_IDLE_TIMEOUT_DAYS',
    DEFAULT_IDLE_TIMEOUT_DAYS,
  );

  const absoluteTimeoutDays = readPositiveInteger(
    'REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS',
    DEFAULT_ABSOLUTE_TIMEOUT_DAYS,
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
