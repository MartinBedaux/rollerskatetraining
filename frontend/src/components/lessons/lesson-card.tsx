import type { Lesson } from '../../types/lesson';
import type { Location } from '../../types/location';
import { formatInTimeZone } from 'date-fns-tz';
import { LessonButton } from './lesson-button';
import { getTranslations } from 'next-intl/server';
import Card from '../card/card';
import { LESSON_TIMEZONE } from '../../lib/config';

type LessonCardProps = {
  lesson: Lesson;
  userId: number | null;
};

export async function LessonCard({
  lesson,
  userId,
}: LessonCardProps) {
  const userIsAttendee = userId !== null && lesson.attendeeIds && lesson.attendeeIds.includes(userId);
  const location: Location = lesson.location ;
  const capacity = lesson.capacity ?? location.capacity;
  const lessonIsFull = capacity !== null && lesson.attendeeCount >= capacity;
  const userIsOnWaitingList = userId !== null && lessonIsFull && lesson.waitingListIds.includes(userId);
  const action = userIsAttendee ? 'cancel' : userIsOnWaitingList ? 'cancel-waiting-list' : lessonIsFull ? 'waiting-list' : 'attend';

  const t = await getTranslations('LessonCard');
  const tLessonLevel = await getTranslations('LessonLevel');

  return (
    <Card data-level={lesson.level}>
      {lesson.title && <h4 className="font-bold mb-2">{lesson.title}</h4>}

      {lesson.description && <p className="mb-2 italic">{lesson.description}</p>}

      <div className="font-semibold">
        {formatInTimeZone(
          new Date(lesson.startDateTime),
          LESSON_TIMEZONE,
          'dd-MM-yyyy',
        )}
      </div>

      <div>
        {formatInTimeZone(
          new Date(lesson.startDateTime),
          LESSON_TIMEZONE,
          'HH:mm',
        )}
        {' – '}
        {formatInTimeZone(
          new Date(lesson.endDateTime),
          LESSON_TIMEZONE,
          'HH:mm',
        )}
      </div>

      <div className="mt-2">
        {t('level')}: {tLessonLevel(lesson.level)}
      </div>

      <div className="mt-2">
        {t('location')}: {location?.name}
      </div>

      <LessonButton
        lessonId={lesson.id}
        action={action}
      />
    </Card>
  );
}
