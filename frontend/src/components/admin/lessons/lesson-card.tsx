import { AdminLesson } from '../../../types/admin/admin-lesson';
import { formatZonedDate } from '../../../lib/helpers/datetime';
import { UserList } from '../user-list';
import { getTranslations } from 'next-intl/server';
import AdminCard from '../card/admin-card';
import CancelLessonButton from './cancel-lesson-button';
import { LessonStatus } from '../../../types/lesson';

type LessonCardProps = {
  lesson: AdminLesson;
  showActions?: boolean;
};

export async function LessonCard({
  lesson,
  showActions = true,
}: LessonCardProps) {
  const capacity = lesson.capacity ?? lesson.location.capacity;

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
          {formatZonedDate(lesson.startDateTime, 'dd-MM-yyyy')}
        </div>

        <div>
          {formatZonedDate(lesson.startDateTime, 'HH:mm')}
          {' – '}
          {formatZonedDate(lesson.endDateTime, 'HH:mm')}
        </div>
      </div>

      <div className="flex flex-wrap space-x-2 space-y-2 *:flex-1 [&_h4]:font-bold">
        <div>
          <h4>{t('location')}</h4>
          <p>{lesson.location?.name}</p>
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
