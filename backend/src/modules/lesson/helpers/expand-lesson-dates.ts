import { addDays, addWeeks, format, isAfter, parseISO } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';

export function expandLessonDatetimes(
  dto: {
    startDate: string;
    startTime: string;
    endTime: string;
    repeatWeekly: boolean;
    repeatUntil?: string;
  },
  timezone: string,
): { startDateTime: Date; endDateTime: Date }[] {
  const dates: string[] = [dto.startDate];

  if (dto.repeatWeekly && dto.repeatUntil) {
    const until = parseISO(dto.repeatUntil);
    let current = parseISO(dto.startDate);
    while (!isAfter(current, until)) {
      dates.push(format(current, 'yyyy-MM-dd'));
      current = addWeeks(current, 1);
    }
  }

  return [...new Set(dates)].sort().map((date) => {
    const startDateTime = fromZonedTime(
      `${date}T${dto.startTime}:00`,
      timezone,
    );
    let endDateTime = fromZonedTime(`${date}T${dto.endTime}:00`, timezone);

    if (endDateTime <= startDateTime) {
      const nextDay = format(addDays(parseISO(date), 1), 'yyyy-MM-dd');
      endDateTime = fromZonedTime(`${nextDay}T${dto.endTime}:00`, timezone);
    }

    return { startDateTime, endDateTime };
  });
}
