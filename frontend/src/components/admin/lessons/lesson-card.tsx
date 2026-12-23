import { AdminLesson } from '../../../types/admin/admin-lesson';
import type { Location } from '../../../types/location';
import { formatInTimeZone } from 'date-fns-tz';
import { UserList } from '../user-list';
import { getTranslations } from 'next-intl/server';
import AdminCard from '../card/admin-card';
import CancelLessonButton from './cancel-lesson-button';
import { LessonStatus } from '../../../types/lesson';
import { LESSON_TIMEZONE } from '../../../lib/config';

type LessonCardProps = {
  lesson: AdminLesson;
  showActions?: boolean;
};

export async function LessonCard({
  lesson,
  showActions = true,
}: LessonCardProps) {
  const location: Location = lesson.location ;

  const capacity = lesson.capacity ?? location.capacity;

  const t = await getTranslations('LessonCard');
  const tForm = await getTranslations('Common.Form');

  return (
    <AdminCard
      showActions={showActions}
      editHref={`/admin/lessons/${lesson.id}/edit`}
      actions={
        lesson.status === LessonStatus.SCHEDULED ? (
          <CancelLessonButton lessonId={lesson.id} />
        ) : undefined
      }
    >
      <div className="flex *:mr-2">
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
      </div>

      <div className="flex flex-wrap space-x-2 space-y-2 *:flex-1 [&_h4]:font-bold">
        <div>
          <h4>{t('location')}</h4>
          <p>{location?.name}</p>
        </div>

        <div>
          <h4>{t('level')}</h4>
          <p>{lesson.level}</p>
        </div>

        <div>
          <h4>{tForm('title')}</h4>
          <p>{lesson.title}</p>
        </div>

        <div className="flex-3!">
          <h4>{tForm('description')}</h4>
          <p>{lesson.description}</p>
        </div>
      </div>
      
      <div className="mt-2">
        {t('attendees')}: {lesson.attendeeCount} / {capacity}
      </div>

      <div className="flex flex-wrap space-x-2 space-y-2 *:flex-1">
        <UserList title={t('attendeesList')} users={lesson.attendees} />
        <UserList title={t('waitingList')} users={lesson.waitingList} />
      </div>
    </AdminCard>
  );
}
