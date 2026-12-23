import type { Lesson } from '../../types/lesson';
import { formatZonedDate } from '../../lib/helpers/datetime';
import { LessonButton } from './lesson-button';
import { getTranslations } from 'next-intl/server';
import Card from '../card/card';

type LessonCardProps = {
  lesson: Lesson;
  userId: number | null;
};

export async function LessonCard({
  lesson,
  userId,
}: LessonCardProps) {
  const userIsAttendee = userId !== null && lesson.attendeeIds && lesson.attendeeIds.includes(userId);
  const capacity = lesson.capacity ?? lesson.location.capacity;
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
        {formatZonedDate(lesson.startDateTime, 'dd-MM-yyyy')}
      </div>

      <div>
        {formatZonedDate(lesson.startDateTime, 'HH:mm')}
        {' – '}
        {formatZonedDate(lesson.endDateTime, 'HH:mm')}
      </div>

      <div className="mt-2">
        {t('level')}: {tLessonLevel(lesson.level)}
      </div>

      <div className="mt-2">
        {t('location')}: {lesson.location?.name}
      </div>

      <LessonButton
        lessonId={lesson.id}
        action={action}
      />
    </Card>
  );
}
