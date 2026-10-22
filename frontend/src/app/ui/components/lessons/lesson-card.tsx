import type { Lesson } from '@/types/lesson';
import type { Location } from '@/types/location';
import { format } from 'date-fns';
import { LessonButton } from './lesson-button';
import { getTranslations } from 'next-intl/server';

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
    <div className="bg-white shadow-md rounded-md p-4 mb-4 flex flex-col justify-between h-full overflow-hidden hover:shadow-lg transition-shadow duration-200 ease-in-out border-b-gray-700 border-2">
      <div className="font-semibold">
        {format(new Date(lesson.startDateTime), 'dd-MM-yyyy')}
      </div>

      <div>
        {format(new Date(lesson.startDateTime), 'HH:mm')}
        {' – '}
        {format(new Date(lesson.endDateTime), 'HH:mm')}
      </div>

      <div className="mt-2">
        {tLessonLevel(lesson.level)}
      </div>

      <div className="mt-2">
        {location?.name}
      </div>

      <div className="mt-2">
        {t('attendees')}: {lesson.attendeeCount} / {location?.capacity}
        <br />
        (this can be deleted if wanted, now added for testing purposes)
      </div>

      <LessonButton
        lessonId={lesson.id}
        action={action}
      />
    </div>
  );
}
