import { expandLessonDatetimes } from './expand-lesson-dates.js';

const TZ = 'Europe/Amsterdam';

describe('expandLessonDatetimes', () => {
  const base = {
    startTime: '19:00',
    endTime: '20:30',
    repeatWeekly: false,
  };

  it('creates a single lesson without repetition', () => {
    const result = expandLessonDatetimes(
      { ...base, startDate: '2026-03-22' },
      TZ,
    );

    expect(result).toHaveLength(1);
    expect(result[0].startDateTime.toISOString()).toBe(
      '2026-03-22T18:00:00.000Z',
    ); // winter time (CET, UTC+1)
  });

  it('generates weekly lessons up to and including the end date', () => {
    const result = expandLessonDatetimes(
      {
        ...base,
        startDate: '2026-03-22',
        repeatWeekly: true,
        repeatUntil: '2026-04-05',
      },
      TZ,
    );

    expect(result.map((l) => l.startDateTime.toISOString())).toEqual([
      '2026-03-22T18:00:00.000Z', // CET  (UTC+1)
      '2026-03-29T17:00:00.000Z', // CEST (UTC+2) — DST transition day
      '2026-04-05T17:00:00.000Z', // CEST (UTC+2)
    ]);
  });

  it('handles the autumn DST transition correctly (Oct 2026)', () => {
    const result = expandLessonDatetimes(
      {
        ...base,
        startDate: '2026-10-18',
        repeatWeekly: true,
        repeatUntil: '2026-10-25',
      },
      TZ,
    );

    expect(result.map((l) => l.startDateTime.toISOString())).toEqual([
      '2026-10-18T17:00:00.000Z', // CEST (UTC+2)
      '2026-10-25T18:00:00.000Z', // CET  (UTC+1) — DST transition day
    ]);
  });

  it('returns exactly one lesson when repeatUntil equals startDate', () => {
    const result = expandLessonDatetimes(
      {
        ...base,
        startDate: '2026-03-22',
        repeatWeekly: true,
        repeatUntil: '2026-03-22',
      },
      TZ,
    );

    expect(result).toHaveLength(1);
  });

  it('shifts an overnight lesson to the next calendar day', () => {
    const result = expandLessonDatetimes(
      {
        startDate: '2026-03-22',
        startTime: '23:00',
        endTime: '00:30',
        repeatWeekly: false,
      },
      TZ,
    );

    // Start 23:00 CET  = 22:00Z; end 00:30 CET (next day) = 23:30Z.
    expect(result[0].startDateTime.toISOString()).toBe(
      '2026-03-22T22:00:00.000Z',
    );
    expect(result[0].endDateTime.toISOString()).toBe(
      '2026-03-22T23:30:00.000Z',
    );
  });

  it('keeps an overnight lesson correct on a DST transition day', () => {
    const result = expandLessonDatetimes(
      {
        startDate: '2026-10-25',
        startTime: '23:00',
        endTime: '00:30',
        repeatWeekly: false,
      },
      TZ,
    );

    // The clock fell back at 03:00 that morning, so 23:00 local is CET (UTC+1):
    // start = 22:00Z. End 00:30 CET on Oct 26 = 23:30Z on Oct 25.
    // The old "+24h" implementation would produce 22:30Z (= 23:30 local, 1h early).
    expect(result[0].startDateTime.toISOString()).toBe(
      '2026-10-25T22:00:00.000Z',
    );
    expect(result[0].endDateTime.toISOString()).toBe(
      '2026-10-25T23:30:00.000Z',
    );
  });
});
