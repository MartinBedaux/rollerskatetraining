import { describe, expect, it } from '@jest/globals';

import { getLessonTimezone } from './lesson.config.js';

describe('getLessonTimezone', () => {
  it('returns a valid IANA timezone', () => {
    expect(getLessonTimezone({ LESSON_TIMEZONE: 'Europe/Amsterdam' })).toBe(
      'Europe/Amsterdam',
    );
  });

  it('trims whitespace around the timezone', () => {
    expect(getLessonTimezone({ LESSON_TIMEZONE: ' Europe/Amsterdam ' })).toBe(
      'Europe/Amsterdam',
    );
  });

  it.each([undefined, '', ' '])(
    'rejects a missing or empty timezone: %s',
    (timezone) => {
      expect(() => getLessonTimezone({ LESSON_TIMEZONE: timezone })).toThrow(
        'LESSON_TIMEZONE environment variable is required',
      );
    },
  );

  it.each(['Invalid/Timezone', 'NotATimezone', 'Europe/'])(
    'rejects an invalid timezone: %s',
    (timezone) => {
      expect(() => getLessonTimezone({ LESSON_TIMEZONE: timezone })).toThrow(
        'LESSON_TIMEZONE must be a valid IANA timezone',
      );
    },
  );
});
