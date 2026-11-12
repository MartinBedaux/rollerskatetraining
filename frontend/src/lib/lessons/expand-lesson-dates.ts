import { addWeeks, isAfter, parseISO, format } from 'date-fns';

export function expandLessonDates({
  startDate,
  repeatWeekly,
  repeatUntil,
}: {
  startDate: string;
  repeatWeekly: boolean;
  repeatUntil?: string;
}): string[] {
  if (!startDate) return [];

  const dates = new Set<string>([startDate]);

  if (repeatWeekly && repeatUntil) {
    const until = parseISO(repeatUntil);
    for (
      let current = parseISO(startDate);
      !isAfter(current, until);
      current = addWeeks(current, 1)
    ) {
      dates.add(format(current, 'yyyy-MM-dd'));
    }
  }

  return [...dates].sort();
}