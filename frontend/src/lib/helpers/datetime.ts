import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { LESSON_TIMEZONE } from '../config';

export function toDateTimeLocal(
  date: string | null | undefined,
): string {
  if (!date) return '';

  return formatInTimeZone(
    date,
    LESSON_TIMEZONE,
    "yyyy-MM-dd'T'HH:mm",
  );
}

export function dateTimeLocalToISOString(value: string): string {
  return fromZonedTime(value, LESSON_TIMEZONE).toISOString();
}

export function formatDateTime(
  date: string | Date,
  locale: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: LESSON_TIMEZONE,
  }).format(new Date(date));
}

export function formatZonedDate(
  date: string | Date,
  format: string,
): string {
  return formatInTimeZone(date, LESSON_TIMEZONE, format);
}