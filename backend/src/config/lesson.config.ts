export function getLessonTimezone(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const timezone = env.LESSON_TIMEZONE?.trim();

  if (!timezone) {
    throw new Error('LESSON_TIMEZONE environment variable is required');
  }

  try {
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
    });
  } catch {
    throw new Error('LESSON_TIMEZONE must be a valid IANA timezone');
  }

  return timezone;
}
